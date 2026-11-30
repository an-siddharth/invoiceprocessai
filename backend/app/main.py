from fastapi import FastAPI

from app.api.routes.invoices import router as invoices_router

app = FastAPI()

app.include_router(invoices_router)