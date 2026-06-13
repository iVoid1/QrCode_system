import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { toPng } from 'html-to-image';
import { Html5QrcodeScanner } from 'html5-qrcode';
import InvitationCard from './InvitationCard';
import type { Invitation } from './types';

const API_BASE = "http://192.168.1.57:8000";

export default function AdminDashboard() {
    const [invites, setInvites] = useState<Invitation[]>([]);
    const [count, setCount] = useState(10);
    const [scanResult, setScanResult] = useState<{ status: string, msg: string } | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const cardRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

    const fetchInvites = async () => {
        try {
            const res = await axios.get<Invitation[]>(`${API_BASE}/invitations`);
            setInvites(res.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchInvites(); }, []);

    const deleteLatest = async () => {
        if (count <= 0) return;
        if (window.confirm(`هل تريد حذف آخر ${count} أكواد غير مرسلة؟`)) {
            try {
                await axios.delete(`${API_BASE}/invitations/delete-latest/${count}`);
                fetchInvites();
            } catch (err) { console.error("خطأ في الحذف", err); }
        }
    };

    const toggleScanner = () => {
        setIsScanning(true);
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner("reader", { fps: 15, qrbox: { width: 250, height: 250 } }, false);
            scanner.render(async (text) => {
                const code = text.split('/').pop();
                const res = await axios.get(`${API_BASE}/verify/${code}`);
                setScanResult(res.data);
                scanner.clear();
                setIsScanning(false);
            }, () => { });
        }, 150);
    };

    const sendInvite = async (invite: Invitation) => {
        console.log(invite);
        const node = cardRefs.current[invite.id];
        if (!node) return;

        try {
            // تحويل البطاقة لصورة - تعمل الآن لأن العنصر ليس hidden
            const dataUrl = await toPng(node, { 
                quality: 1, 
                pixelRatio: 3, 
                backgroundColor: '#0f172a',
                cacheBust: true 
            });
            console.log(dataUrl);
            const response = await fetch(dataUrl);
            const blob = await response.blob();
            console.log("", blob);
            console.log(response)
            // نسخ الصورة للحافظة
            const item = new ClipboardItem({ "image/png": blob });
            await navigator.clipboard.write([item]);

            await axios.patch(`${API_BASE}/mark-sent/${invite.id}`);
            fetchInvites();

            // فتح واتساب
            const waUrl = `https://wa.me/?text=${encodeURIComponent("تفضل بطاقة دعوتك الرسمية (يرجى لصق الصورة هنا)")}`;
            window.open(waUrl, '_blank');

        } catch (error) {
            console.error("خطأ:", error);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans pb-20" dir="rtl">
            <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3">
                <div className="max-w-5xl mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-black tracking-tight text-indigo-600">القائمة 🎟️</h1>
                    <button onClick={toggleScanner} className="bg-indigo-600 text-white px-5 py-2 rounded-full font-bold shadow-lg shadow-indigo-200 active:scale-95 transition-all text-sm">
                        سكان سريع 📸
                    </button>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-4 mt-4">
                <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-8">
                    <h2 className="text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest text-center md:text-right">التحكم بالأكواد</h2>
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={count}
                                onChange={e => setCount(parseInt(e.target.value) || 0)}
                                className="flex-1 bg-slate-50 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-lg font-bold"
                            />
                            <button
                                onClick={() => axios.post(`${API_BASE}/generate/${count}`).then(fetchInvites)}
                                className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-black transition-colors"
                            >
                                توليد
                            </button>
                        </div>
                        <button
                            onClick={deleteLatest}
                            className="w-full py-2 text-rose-500 bg-rose-50 rounded-xl text-xs font-black hover:bg-rose-100 transition-colors"
                        >
                            حذف آخر {count} أكواد غير مرسلة 🗑️
                        </button>
                    </div>
                </section>

                {scanResult && (
                    <div className={`fixed bottom-10 left-4 right-4 z-50 p-5 rounded-2xl shadow-2xl border flex items-center justify-between animate-bounce ${scanResult.status === 'success' ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-rose-500 border-rose-400 text-white'}`}>
                        <span className="font-bold">{scanResult.msg}</span>
                        <button onClick={() => setScanResult(null)} className="bg-white/20 px-4 py-1 rounded-full text-xs uppercase font-black">تم</button>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {invites.map((inv) => (
                        <div key={inv.id} className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative">
                            
                            {/* الحل هنا: جعل العنصر موجوداً تقنياً ولكن مخفي بصرياً */}
                            <div style={{ position: 'absolute', left: '-9999px', top: '0', opacity: 0, pointerEvents: 'none' }}>
                                <InvitationCard 
                                    uniqueCode={inv.unique_code} 
                                    cardRef={el => cardRefs.current[inv.id] = el} 
                                    numberOfInvites={inv.id} 
                                />
                            </div>

                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">رقم الدعوة</p>
                                    <p className="text-xl font-bold text-slate-800">#{inv.id}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${inv.is_sent ? 'bg-slate-100 text-slate-400' : 'bg-emerald-100 text-emerald-600'}`}>
                                    {inv.is_sent ? 'تم الإرسال' : 'نشط'}
                                </div>
                            </div>
                            <button
                                onClick={() => sendInvite(inv)}
                                disabled={inv.is_sent}
                                className={`w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${inv.is_sent ? 'bg-slate-50 text-slate-300 border border-slate-100' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white border border-indigo-100'}`}
                            >
                                <span>{inv.is_sent ? 'أرسلت بنجاح' : 'تجهيز وإرسال'}</span>
                                {!inv.is_sent && <span>➔</span>}
                            </button>
                        </div>
                    ))}
                </div>
            </main>

            {isScanning && (
                <div className="fixed inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center p-6 backdrop-blur-lg">
                    <div className="w-full max-w-sm text-white">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold">ماسح الأكواد</h3>
                            <button onClick={() => setIsScanning(false)} className="bg-white/10 w-10 h-10 rounded-full flex items-center justify-center font-black">✕</button>
                        </div>
                        <div id="reader" className="overflow-hidden rounded-4xl border-4 border-indigo-500 shadow-2xl bg-black"></div>
                    </div>
                </div>
            )}
        </div>
    );
}