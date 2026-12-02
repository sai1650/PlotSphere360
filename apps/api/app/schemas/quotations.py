from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class QuotationItemCreate(BaseModel):
    category: str # CIVIL, FOUNDATION, ELECTRICAL, PLUMBING, PAINTING, FLOORING, CEILING, KITCHEN
    item_description: str
    quantity: float
    unit: str
    unit_rate: float
    amount: float
    notes: Optional[str] = None

class QuotationCreate(BaseModel):
    builder_request_id: str
    subtotal_civil: float
    subtotal_mep: float
    subtotal_finishes: float
    subtotal_labor: float
    taxes: float
    contingency_percentage: float = 5.0
    total_amount: float
    notes: Optional[str] = None
    items: List[QuotationItemCreate]

class QuotationRevisionRequest(BaseModel):
    changes_summary: str
    requested_by: str = "CLIENT" # CLIENT or BUILDER
    adjusted_amount: Optional[float] = None
