import { QRCodeSVG } from 'qrcode.react';

type Props = {
  uniqueCode: string;
  cardRef: (el: HTMLDivElement | null) => void;
  numberOfInvites: number;
};

export default function InvitationCard({ uniqueCode, cardRef , numberOfInvites }: Props) {
  return (
    <div className="absolute -left-[9999px] top-0">
      <div 
        ref={cardRef}
        className="w-[500px] h-[700px] bg-[#0f172a] p-12 flex flex-col items-center justify-between relative overflow-hidden text-white border-[16px] border-[#c4a661]"
        style={{ fontFamily: 'Arial, sans-serif' }}
      >
        {/* زخرفة خلفية */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full border-[40px] border-[#c4a661]"></div>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full border-[40px] border-[#c4a661]"></div>
        </div>

        <div className="z-10 text-center">
          <h2 className="text-[#c4a661] text-4xl font-bold tracking-[0.2em] mb-2">دعوة حضور</h2>
          <div className="h-0.5 w-40 bg-[#c4a661] mx-auto mb-6"></div>
          <p className="text-xl italic text-gray-300">يتشرف الحفل بدعوتكم الكريمة</p>
        </div>

        {/* منطقة الـ QR Code */}
        <div className="z-10 bg-white p-6 rounded-2xl shadow-[0_0_50px_rgba(196,166,97,0.3)] border-4 border-[#c4a661]">
          <QRCodeSVG 
            value={`https://your-domain.com/verify/${uniqueCode}`} 
            size={220}
            level="H"
          />
        </div>

        <div className="z-10 text-center">
          <p className="text-[#c4a661] font-mono text-lg mb-1 tracking-widest uppercase">
            Code: {uniqueCode.slice(0, 8)}
          </p>
          <p className="text-[#c4a661] font-mono text-sm mb-1 tracking-widest uppercase">
            Number: {numberOfInvites}
          </p>
          <div className="h-[1px] w-full bg-gray-700 my-4"></div>
          <p className="text-sm text-gray-400">يرجى إبراز الكود عند بوابة الدخول</p>
          <p className="text-xs text-gray-500 mt-2 font-light">صالح للاستخدام لمرة واحدة فقط</p>
        </div>
      </div>
    </div>
  );
}