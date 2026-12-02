from typing import Optional
from pydantic import BaseModel, EmailStr

class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    password: str
    confirm_password: str
    accept_terms: bool
    verification_code: Optional[str] = None

class UserLogin(BaseModel):
    identifier: str # Email address or Phone number
    password: str
    remember_me: Optional[bool] = False
    mfa_code: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    identifier: str # Email or Phone number

class ResetPasswordRequest(BaseModel):
    identifier: str
    token_or_otp: str
    new_password: str
    confirm_password: str

class VerifyOTPRequest(BaseModel):
    identifier: str
    otp: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str
    role: str
    org_id: str
    requires_mfa: bool = False
    message: Optional[str] = None

class UserProfile(BaseModel):
    id: str
    email: str
    full_name: str
    phone: Optional[str] = None
    system_role: str
    avatar_url: Optional[str] = None
    is_active: bool
    mfa_enabled: Optional[bool] = False
