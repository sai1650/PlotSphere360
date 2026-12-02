from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import MaterialCatalog, CustomizationSelection
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/materials", tags=["Materials & Interior Studio"])

class SelectionItem(BaseModel):
    material_id: str
    room_target: str
    quantity: float = 1.0

class SaveSelectionsRequest(BaseModel):
    design_project_id: str
    selections: List[SelectionItem]

@router.get("")
def list_materials(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(MaterialCatalog)
    if category:
        query = query.filter(MaterialCatalog.category == category.upper())
    materials = query.all()
    return [
        {
            "id": m.id,
            "category": m.category,
            "name": m.name,
            "product_code": m.product_code,
            "manufacturer": m.manufacturer,
            "specifications": m.specifications,
            "unit_cost": m.unit_cost,
            "unit_type": m.unit_type,
            "preview_color": m.preview_color,
            "texture_url": m.texture_url
        }
        for m in materials
    ]

@router.post("/customizations")
def save_customizations(
    data: SaveSelectionsRequest,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    # Clear existing selections for this project
    db.query(CustomizationSelection).filter(
        CustomizationSelection.design_project_id == data.design_project_id
    ).delete()

    created = []
    total_material_cost = 0.0

    for s in data.selections:
        mat = db.query(MaterialCatalog).filter(MaterialCatalog.id == s.material_id).first()
        if mat:
            cost = mat.unit_cost * s.quantity
            sel = CustomizationSelection(
                design_project_id=data.design_project_id,
                material_id=mat.id,
                room_target=s.room_target,
                quantity=s.quantity,
                calculated_cost=cost
            )
            db.add(sel)
            total_material_cost += cost
            created.append({
                "material_id": mat.id,
                "name": mat.name,
                "room": s.room_target,
                "code": mat.product_code,
                "cost": cost
            })
    db.commit()

    return {
        "success": True,
        "total_material_cost": round(total_material_cost, 2),
        "items": created
    }

@router.get("/customizations/{project_id}")
def get_customizations(project_id: str, db: Session = Depends(get_db)):
    selections = db.query(CustomizationSelection).filter(
        CustomizationSelection.design_project_id == project_id
    ).all()
    
    return [
        {
            "id": s.id,
            "room_target": s.room_target,
            "quantity": s.quantity,
            "calculated_cost": s.calculated_cost,
            "material": {
                "id": s.material.id,
                "name": s.material.name,
                "category": s.material.category,
                "product_code": s.material.product_code,
                "unit_cost": s.material.unit_cost,
                "unit_type": s.material.unit_type,
                "preview_color": s.material.preview_color
            }
        }
        for s in selections if s.material
    ]
