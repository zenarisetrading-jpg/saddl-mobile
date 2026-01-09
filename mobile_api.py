"""
Mobile API Server
=================
FastAPI REST API for SADDLE AdPulse mobile companion app.

This is a THIN WRAPPER around existing Python backend services.
No business logic recreation - just REST endpoints for mobile.

Endpoints:
  POST /api/auth/login       - Authenticate user
  GET  /api/accounts         - List accounts for user's org
  GET  /api/accounts/{id}/health   - Account health overview
  GET  /api/accounts/{id}/insights - Key insights (max 3)
  GET  /api/accounts/{id}/impact   - Recent actions (max 10, last 14 days)
"""

import os
import sys
from datetime import datetime, timedelta
from typing import Optional, List
from pathlib import Path

# Add desktop to path for importing existing services
DESKTOP_PATH = Path(__file__).parent.parent / "desktop"
sys.path.insert(0, str(DESKTOP_PATH))

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from jose import JWTError, jwt
from dotenv import load_dotenv

# Load environment from parent .env
load_dotenv(Path(__file__).parent.parent / ".env")

# Import existing services (reusing backend logic!)
try:
    from core.auth.service import AuthService
    from core.auth.models import User, Role
except ImportError as e:
    print(f"Warning: Could not import auth services: {e}")
    AuthService = None

# ==========================================
# CONFIGURATION
# ==========================================

# JWT Configuration
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", os.environ.get("SECRET_KEY", "saddle-mobile-dev-key-change-in-prod"))
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7

# Database
DB_URL = os.environ.get("DATABASE_URL") or os.environ.get("SUPABASE_DB_URL")

# ==========================================
# FASTAPI APP
# ==========================================

app = FastAPI(
    title="SADDLE AdPulse Mobile API",
    description="REST API for mobile companion app",
    version="1.0.0"
)

# CORS middleware (adjust origins for production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Services (lazy init)
_auth_service = None
_db_connection = None

def get_auth_service():
    global _auth_service
    if _auth_service is None and AuthService:
        _auth_service = AuthService()
    return _auth_service

def get_db_connection():
    """Get a raw psycopg2 connection for direct queries."""
    import psycopg2
    return psycopg2.connect(DB_URL)

# ==========================================
# PYDANTIC MODELS (Request/Response)
# ==========================================

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    organization_id: str
    role: str

class LoginResponse(BaseModel):
    token: str
    expires_at: str
    user: UserResponse

class Account(BaseModel):
    id: str
    name: str
    health_status: str
    last_updated: str

class AccountsResponse(BaseModel):
    accounts: List[Account]

class WeekSummary(BaseModel):
    spend: float
    sales: float
    roas: float

class LastAction(BaseModel):
    impact: str
    description: str

class HealthResponse(BaseModel):
    health_score: int
    health_status: str
    week_summary: WeekSummary
    last_action: LastAction
    last_updated: str

class Insight(BaseModel):
    type: str
    headline: str
    metric: str
    explanation: str

class InsightsResponse(BaseModel):
    insights: List[Insight]
    last_updated: str

class ImpactAction(BaseModel):
    action: str
    date: str
    impact_summary: str
    confidence: str

class ImpactResponse(BaseModel):
    actions: List[ImpactAction]
    last_updated: str

class ErrorResponse(BaseModel):
    error: str
    message: Optional[str] = None

# ==========================================
# JWT HELPERS
# ==========================================

def create_access_token(user: User) -> tuple:
    """Create JWT token for authenticated user."""
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    
    # Handle role value extraction
    role_value = user.role.value if hasattr(user.role, 'value') else str(user.role)
    
    to_encode = {
        "sub": str(user.id),
        "email": user.email,
        "org_id": str(user.organization_id),
        "role": role_value,
        "exp": expire
    }
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt, expire

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Verify JWT token and return payload."""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )
        
        return payload
        
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

# ==========================================
# HEALTH STATUS HELPERS
# ==========================================

def calculate_health_status(health_score: float) -> str:
    """Convert health score to status badge."""
    if health_score is None:
        return "Unknown"
    if health_score >= 70:
        return "Stable"
    elif health_score >= 40:
        return "Watch"
    else:
        return "At Risk"

def format_relative_time(dt: datetime) -> str:
    """Format datetime as relative time ('2 days ago')."""
    if dt is None:
        return "Unknown"
    
    now = datetime.now()
    if dt.tzinfo:
        now = datetime.now(dt.tzinfo)
    
    diff = now - dt
    
    if diff.days == 0:
        hours = diff.seconds // 3600
        if hours == 0:
            mins = diff.seconds // 60
            return f"{mins}m ago" if mins > 0 else "Just now"
        return f"{hours}h ago"
    elif diff.days < 7:
        return f"{diff.days}d ago"
    else:
        return dt.strftime("%b %d")

# ==========================================
# ENDPOINTS
# ==========================================

@app.get("/")
def root():
    """Health check endpoint."""
    return {"status": "ok", "service": "SADDLE AdPulse Mobile API", "version": "1.0.0"}

@app.get("/health")
def health_check():
    """Detailed health check."""
    db_status = "unknown"
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT 1")
        cur.close()
        conn.close()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return {
        "status": "ok",
        "database": db_status,
        "auth_service": "available" if get_auth_service() else "unavailable"
    }

# ------------------------------------------
# 1. Authentication
# ------------------------------------------

@app.post("/api/auth/login", response_model=LoginResponse)
def login(request: LoginRequest):
    """
    Authenticate user with email and password.
    Returns JWT token for subsequent requests.
    """
    auth_service = get_auth_service()
    
    if not auth_service:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable"
        )
    
    # Call existing auth service
    result = auth_service.sign_in(request.email, request.password)
    
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=result.get("error", "Invalid credentials")
        )
    
    user: User = result["user"]
    
    # Generate JWT token
    token, expires_at = create_access_token(user)
    
    # Handle role value extraction
    role_value = user.role.value if hasattr(user.role, 'value') else str(user.role)
    
    return LoginResponse(
        token=token,
        expires_at=expires_at.isoformat() + "Z",
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            organization_id=str(user.organization_id),
            role=role_value
        )
    )

# ------------------------------------------
# 2. Get Accounts
# ------------------------------------------

@app.get("/api/accounts", response_model=AccountsResponse)
def get_accounts(token_payload: dict = Depends(verify_token)):
    """
    Get all accounts accessible to the authenticated user.
    Filtered by organization.
    """
    org_id = token_payload["org_id"]
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Query accounts from database with health metrics
        # NOTE: account_health_metrics uses display_name as client_id, not UUID
        query = """
            SELECT 
                aa.id,
                aa.display_name,
                aa.status,
                aa.created_at,
                ahm.health_score,
                ahm.updated_at as metrics_updated
            FROM amazon_accounts aa
            LEFT JOIN account_health_metrics ahm ON aa.display_name = ahm.client_id
            WHERE aa.organization_id = %s
            AND aa.status = 'ACTIVE'
            ORDER BY aa.display_name;
        """
        
        cur.execute(query, (org_id,))
        rows = cur.fetchall()
        
        cur.close()
        conn.close()
        
        accounts = []
        for row in rows:
            account_id, name, status, created_at, health_score, metrics_updated = row
            
            # Calculate health status from score
            health_status = calculate_health_status(health_score or 70)
            
            # Use metrics updated time or created_at
            last_update = metrics_updated or created_at or datetime.now()
            
            accounts.append(Account(
                id=str(account_id),
                name=name,
                health_status=health_status,
                last_updated=last_update.isoformat() + "Z" if isinstance(last_update, datetime) else str(last_update)
            ))
        
        return AccountsResponse(accounts=accounts)
        
    except Exception as e:
        print(f"Error fetching accounts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch accounts"
        )

# ------------------------------------------
# 3. Get Account Health
# ------------------------------------------

@app.get("/api/accounts/{account_id}/health", response_model=HealthResponse)
def get_account_health(
    account_id: str,
    token_payload: dict = Depends(verify_token)
):
    """
    Get health overview for a specific account.
    Includes health score, week summary, and last action.
    """
    org_id = token_payload["org_id"]
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Verify account belongs to user's org AND get display_name (used as client_id in metrics tables)
        verify_query = """
            SELECT display_name FROM amazon_accounts
            WHERE id = %s AND organization_id = %s;
        """
        cur.execute(verify_query, (account_id, org_id))
        result = cur.fetchone()
        if not result:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Account not found"
            )
        
        # Use display_name as client_id for all metrics queries
        client_id = result[0]
        
        # Get health metrics from account_health_metrics table
        health_query = """
            SELECT 
                health_score,
                total_spend,
                total_sales,
                current_roas,
                updated_at
            FROM account_health_metrics
            WHERE client_id = %s;
        """
        cur.execute(health_query, (client_id,))
        health_row = cur.fetchone()
        
        if health_row:
            health_score, total_spend, total_sales, roas, last_updated = health_row
        else:
            # Fallback: Calculate from target_stats (last 7 days)
            fallback_query = """
                SELECT 
                    SUM(spend) as total_spend,
                    SUM(sales) as total_sales
                FROM target_stats
                WHERE client_id = %s
                AND start_date >= CURRENT_DATE - INTERVAL '7 days';
            """
            cur.execute(fallback_query, (client_id,))
            fallback_row = cur.fetchone()
            total_spend = fallback_row[0] or 0 if fallback_row else 0
            total_sales = fallback_row[1] or 0 if fallback_row else 0
            roas = (total_sales / total_spend) if total_spend > 0 else 0
            health_score = 70  # Default
            last_updated = datetime.now()
        
        # Get last action from actions_log
        action_query = """
            SELECT 
                action_type,
                reason,
                action_date
            FROM actions_log
            WHERE client_id = %s
            ORDER BY action_date DESC
            LIMIT 1;
        """
        cur.execute(action_query, (client_id,))
        action_row = cur.fetchone()
        
        cur.close()
        conn.close()
        
        # Build last action response
        if action_row:
            action_type, reason, action_date = action_row
            last_action = LastAction(
                impact="positive",  # Simplified - could calculate from metrics
                description=f"{action_type}: {reason or 'Optimization applied'}"[:60]
            )
        else:
            last_action = LastAction(
                impact="neutral",
                description="No recent actions"
            )
        
        return HealthResponse(
            health_score=int(health_score or 70),
            health_status=calculate_health_status(health_score),
            week_summary=WeekSummary(
                spend=round(float(total_spend or 0), 2),
                sales=round(float(total_sales or 0), 2),
                roas=round(float(roas or 0), 2)
            ),
            last_action=last_action,
            last_updated=(last_updated.isoformat() if isinstance(last_updated, datetime) else str(last_updated)) + "Z"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching health: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch account health"
        )

# ------------------------------------------
# 4. Get Insights
# ------------------------------------------

@app.get("/api/accounts/{account_id}/insights", response_model=InsightsResponse)
def get_account_insights(
    account_id: str,
    token_payload: dict = Depends(verify_token)
):
    """
    Get key insights for an account.
    Max 3 insights: 2 positive + 1 watchout.
    
    Dynamically generated from account health metrics.
    """
    org_id = token_payload["org_id"]
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Verify account access and get display_name (used as client_id)
        verify_query = """
            SELECT display_name FROM amazon_accounts
            WHERE id = %s AND organization_id = %s;
        """
        cur.execute(verify_query, (account_id, org_id))
        result = cur.fetchone()
        if not result:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Account not found"
            )
        
        client_id = result[0]
        
        # Get health metrics for insight generation
        metrics_query = """
            SELECT 
                health_score, roas_score, waste_score, cvr_score,
                waste_ratio, wasted_spend, current_roas, current_acos,
                cvr, total_spend, total_sales
            FROM account_health_metrics
            WHERE client_id = %s;
        """
        cur.execute(metrics_query, (client_id,))
        metrics_row = cur.fetchone()
        
        # Get recent action counts
        action_query = """
            SELECT action_type, COUNT(*) as cnt
            FROM actions_log
            WHERE client_id = %s
            AND action_date >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY action_type;
        """
        cur.execute(action_query, (client_id,))
        action_counts = dict(cur.fetchall())
        
        cur.close()
        conn.close()
        
        insights = []
        
        if metrics_row:
            (health_score, roas_score, waste_score, cvr_score,
             waste_ratio, wasted_spend, current_roas, current_acos,
             cvr, total_spend, total_sales) = metrics_row
            
            # Generate positive insights
            if current_roas and current_roas >= 2.0:
                insights.append(Insight(
                    type="positive",
                    headline="Strong ROAS performance",
                    metric=f"{current_roas:.1f}x ROAS this week",
                    explanation="Campaigns are generating healthy returns"
                ))
            
            if action_counts.get('harvest', 0) > 0:
                insights.append(Insight(
                    type="positive",
                    headline="New keyword opportunities found",
                    metric=f"{action_counts.get('harvest', 0)} terms harvested",
                    explanation="High-converting search terms ready for exact match"
                ))
            
            # Generate watchout insights
            if waste_ratio and waste_ratio > 0.15:
                insights.append(Insight(
                    type="watchout",
                    headline="Wasted spend detected",
                    metric=f"${wasted_spend:.0f} low-performance spend" if wasted_spend else f"{waste_ratio*100:.0f}% waste ratio",
                    explanation="Consider reviewing low-converting keywords"
                ))
            elif current_acos and current_acos > 0.35:
                insights.append(Insight(
                    type="watchout",
                    headline="ACoS above target",
                    metric=f"{current_acos*100:.0f}% ACoS",
                    explanation="Spend efficiency could improve"
                ))
        
        # Fallback if no metrics available
        if not insights:
            insights = [
                Insight(
                    type="positive",
                    headline="Account connected",
                    metric="Monitoring active",
                    explanation="Data collection in progress"
                ),
                Insight(
                    type="positive",
                    headline="Ready for optimization",
                    metric="System ready",
                    explanation="Upload reports to see insights"
                )
            ]
        
        # Ensure max 3 insights (2 positive + 1 watchout)
        positives = [i for i in insights if i.type == "positive"][:2]
        watchouts = [i for i in insights if i.type == "watchout"][:1]
        insights = positives + watchouts
        
        return InsightsResponse(
            insights=insights,
            last_updated=datetime.now().isoformat() + "Z"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching insights: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch insights"
        )

# ------------------------------------------
# 5. Get Impact Actions
# ------------------------------------------

@app.get("/api/accounts/{account_id}/impact", response_model=ImpactResponse)
def get_account_impact(
    account_id: str,
    token_payload: dict = Depends(verify_token)
):
    """
    Get recent optimization actions and their impact.
    Last 14 days, max 10 actions.
    """
    org_id = token_payload["org_id"]
    
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Verify account access and get display_name (used as client_id)
        verify_query = """
            SELECT display_name FROM amazon_accounts
            WHERE id = %s AND organization_id = %s;
        """
        cur.execute(verify_query, (account_id, org_id))
        result = cur.fetchone()
        if not result:
            cur.close()
            conn.close()
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Account not found"
            )
        
        client_id = result[0]
        
        # Query action history
        impact_query = """
            SELECT 
                action_type,
                entity_name,
                old_value,
                new_value,
                reason,
                action_date
            FROM actions_log
            WHERE client_id = %s
            AND action_date >= CURRENT_DATE - INTERVAL '14 days'
            ORDER BY action_date DESC
            LIMIT 10;
        """
        
        cur.execute(impact_query, (client_id,))
        rows = cur.fetchall()
        
        cur.close()
        conn.close()
        
        actions = []
        for row in rows:
            action_type, entity_name, old_value, new_value, reason, action_date = row
            
            # Build action description
            if action_type == 'bid_change':
                action_desc = f"Bid adjusted: {entity_name or 'keyword'}"
                if old_value and new_value:
                    action_desc = f"Bid: ${old_value} → ${new_value}"
                impact_summary = reason or "Optimization applied"
            elif action_type == 'harvest':
                action_desc = f"Harvested: {entity_name or 'search term'}"
                impact_summary = "New exact match keyword created"
            elif action_type == 'negative':
                action_desc = f"Negative added: {entity_name or 'term'}"
                impact_summary = "Low-performer blocked"
            else:
                action_desc = f"{action_type}: {entity_name or 'action'}"
                impact_summary = reason or "Optimization applied"
            
            actions.append(ImpactAction(
                action=action_desc[:60],
                date=format_relative_time(action_date) if action_date else "Recently",
                impact_summary=impact_summary[:80],
                confidence="High" if action_type in ['bid_change', 'harvest'] else "Medium"
            ))
        
        return ImpactResponse(
            actions=actions,
            last_updated=datetime.now().isoformat() + "Z"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching impact: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch impact actions"
        )

# ==========================================
# ERROR HANDLERS
# ==========================================

from fastapi.responses import JSONResponse

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "status_code": exc.status_code}
    )

# ==========================================
# RUN SERVER
# ==========================================

if __name__ == "__main__":
    import uvicorn
    
    print("=" * 60)
    print("SADDLE AdPulse Mobile API")
    print("=" * 60)
    print(f"Database URL: {'SET' if DB_URL else 'NOT SET'}")
    print(f"JWT Secret: {'SET' if SECRET_KEY != 'saddle-mobile-dev-key-change-in-prod' else 'USING DEFAULT (change in production!)'}")
    print("=" * 60)
    
    # Development server
    uvicorn.run(
        "mobile_api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
