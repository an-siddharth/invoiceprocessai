from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.invoices import router as invoices_router
from app.api.routes.purchase_orders import router as purchase_orders_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(invoices_router)
app.include_router(purchase_orders_router)