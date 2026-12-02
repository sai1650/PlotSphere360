from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class PromptAnalysisRequest(BaseModel):
    user_prompt: str
    project_id: Optional[str] = None
    plot_id: Optional[str] = None

class ExtractedDesignSpecs(BaseModel):
    property_type: str
    floors: int
    bedrooms: int
    bathrooms: int
    living_room_style: str
    double_height_living: bool
    chandelier_preference: Optional[str] = None
    staircase_style: Optional[str] = None
    flooring_material: Optional[str] = None
    wall_color_scheme: Optional[str] = None
    kitchen_style: Optional[str] = None
    features: List[str] = []
    budget_range_usd: Optional[str] = None

class ClarificationQuestion(BaseModel):
    id: str
    question: str
    category: str
    options: List[str]

class GenerationResponse(BaseModel):
    version_id: str
    project_id: str
    version_number: int
    user_prompt: str
    concept_summary: str
    extracted_specifications: Dict[str, Any]
    clarification_questions: List[ClarificationQuestion]
    images: List[Dict[str, Any]]
    disclaimer: str = "Concept visual demonstration only. Non-structural architectural visualization."

class SendToBuilderRequest(BaseModel):
    version_id: str
    builder_id: Optional[str] = None
    target_budget: Optional[float] = None
    notes: Optional[str] = None
