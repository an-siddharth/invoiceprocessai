
from app.database.connection import engine, Base
from app.database.models import InvoiceRecord, PurchaseOrder

def init_db():
    Base.metadata.create_all(bind=engine)
    print("NEON DATABASE TABLES CREATED SUCCESSFULLY")

if __name__ == "__main__":
    init_db()