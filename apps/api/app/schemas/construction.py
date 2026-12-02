from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class MilestoneUpdate(BaseModel):
    progress_percentage: float
    status: str # UPCOMING, IN_PROGRESS, VERIFICATION_PENDING, COMPLETED, DELAYED
    notes: Optional[str] = None
    actual_completion_date: Optional[datetime] = None

class EvidenceUpload(BaseModel):
    media_url: str
    media_type: str = "IMAGE" # IMAGE, VIDEO
    room_tag: Optional[str] = None
    caption: Optional[str] = None
    gps_coordinates: Optional[Dict[str, Any]] = None

class InspectionSubmit(BaseModel):
    left_reference_image_url: str
    right_site_evidence_url: str
    checklist_results: List[Dict[str, Any]] = []
    inspector_decision: str # APPROVED, CORRECTION_REQUIRED, REJECTED
    inspector_remarks: Optional[str] = None
    ai_advisory_findings: Optional[Dict[str, Any]] = None

class MessageCreate(BaseModel):
    conversation_channel_id: str
    recipient_id: str
    content: str
    attachment_urls: List[str] = []
