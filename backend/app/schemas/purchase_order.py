from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PurchaseOrderCreate(BaseModel):
    po_number: str = Field(min_length=1, max_length=100)
    vendor_name: str = Field(min_length=1, max_length=255)
    approved_amount: Decimal = Field(gt=0)

    @field_validator("po_number", "vendor_name")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank.")
        return value


class PurchaseOrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    po_number: str
    vendor_name: str
    approved_amount: Decimal
    status: str