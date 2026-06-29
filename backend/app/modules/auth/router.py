from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import User, Organization
from app.core.security import verify_password, get_password_hash, create_access_token
from app.modules.auth.schemas import UserLogin, UserCreate, Token, UserOut

router = APIRouter()

@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate a user and return an access token."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated"
        )
    
    # Create the access token encoding userId, organizationId, and role
    token_data = {
        "sub": str(user.id),
        "org_id": str(user.organization_id),
        "role": user.role
    }
    access_token = create_access_token(data=token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/register-bootstrap", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_bootstrap(payload: UserCreate, db: Session = Depends(get_db)):
    """Developer helper to bootstrap a new Organization and first User (CEO) for testing."""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create a new organization automatically for this bootstrapped user
    org_name = f"{payload.first_name}'s Poultry Operations"
    org = Organization(name=org_name, tier="ENTERPRISE")
    db.add(org)
    db.flush() # Flush to populate org.id
    
    # Create user
    new_user = User(
        organization_id=org.id,
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        first_name=payload.first_name,
        last_name=payload.last_name,
        role=payload.role,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user
