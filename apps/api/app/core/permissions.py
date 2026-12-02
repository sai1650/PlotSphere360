from enum import Enum
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from app.core.security import decode_access_token

class SystemRole(str, Enum):
    ADMIN = "ADMIN"
    SUPER_ADMIN = "SUPER_ADMIN"
    OWNER = "OWNER"
    CLIENT = "CLIENT"
    BUILDER = "BUILDER"
    ARCHITECT = "ARCHITECT"
    SITE_ENGINEER = "SITE_ENGINEER"
    SALES_EXEC = "SALES_EXEC"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)

def get_current_user_payload(token: str = Depends(oauth2_scheme)) -> dict:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided. Please log in.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload

def require_roles(allowed_roles: list[SystemRole]):
    def role_checker(payload: dict = Depends(get_current_user_payload)):
        user_role = payload.get("role")
        admin_roles = [SystemRole.SUPER_ADMIN.value, SystemRole.ADMIN.value]
        if user_role not in [r.value for r in allowed_roles] and user_role not in admin_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted for role {user_role}"
            )
        return payload
    return role_checker

def require_project_access(project_client_id: str, project_builder_id: str, payload: dict):
    user_id = payload.get("sub")
    role = payload.get("role")
    admin_roles = [SystemRole.SUPER_ADMIN.value, SystemRole.ADMIN.value, SystemRole.OWNER.value]
    
    if role in admin_roles:
        return True
    if role == SystemRole.CLIENT.value and user_id == project_client_id:
        return True
    if role == SystemRole.BUILDER.value and user_id == project_builder_id:
        return True
        
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied: You do not have ownership or assignment to this project."
    )
