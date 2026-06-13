from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal, Invitation
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# تفعيل CORS عشان React يشبك بدون مشاكل
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

# 1. توليد أكواد جديدة
@app.post("/generate/{count}")
def generate_codes(count: int, db: Session = Depends(get_db)):
    for _ in range(count):
        db.add(Invitation())
    db.commit()
    return {"message": f"Generated {count} codes"}

@app.delete("/invitations/delete-latest/{amount}")
def delete_latest(amount: int, db: Session = Depends(get_db)):
    # جلب آخر الدعوات التي لم تُرسل بعد
    to_delete = db.query(Invitation)\
        .filter(Invitation.is_sent == False)\
        .order_by(Invitation.id.desc())\
        .limit(amount)\
        .all()
    
    deleted_ids = []
    for invite in to_delete:
        deleted_ids.append(invite.id)
        db.delete(invite)
    
    db.commit()
    return {"status": "success", "deleted_count": len(deleted_ids)}

# 2. جلب كل الأكواد (للوحة التحكم)
@app.get("/invitations")
def get_all(db: Session = Depends(get_db)):
    return db.query(Invitation).order_by(Invitation.is_sent).all()

# 3. تحديث حالة الإرسال (Ajax)
@app.patch("/mark-sent/{inv_id}")
def mark_sent(inv_id: int, db: Session = Depends(get_db)):
    inv = db.query(Invitation).filter(Invitation.id == inv_id).first()
    if not inv: raise HTTPException(status_code=404)
    inv.is_sent = True # type: ignore
    db.commit()
    return {"status": "updated", "is_sent": inv.is_sent} # type: ignore

# 4. التحقق عند بوابة الدخول
@app.get("/verify/{code}")
def verify(code: str, db: Session = Depends(get_db)):
    inv = db.query(Invitation).filter(Invitation.unique_code == code).first()
    if not inv: return {"status": "error", "msg": "invitation not found"}
    if inv.is_used: return {"status": "warning", "msg": "already used"} # type: ignore

    inv.is_used = True # type: ignore
    db.commit()
    return {"status": "success", "msg": "access granted"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)