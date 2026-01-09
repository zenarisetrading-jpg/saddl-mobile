# Backend API Implementation Guide

## Overview

This guide shows how to implement the 5 REST API endpoints required by the mobile app. The implementation **reuses your existing Python backend logic** - no business logic recreation needed.

**Estimated Time:** 4-6 hours for complete implementation

---

## Architecture

```
Mobile App (React Native)
    ↓ HTTPS
REST API (FastAPI) ← YOU IMPLEMENT THIS
    ↓
Existing Python Services (core/auth/service.py, core/postgres_manager.py, etc.)
    ↓
PostgreSQL Database (Supabase)
```

**Key Principle:** The REST API is a **thin wrapper** that calls your existing services and formats responses for mobile.

---

## Step 1: Install Dependencies

Create a new file `mobile/requirements.txt` in your desktop directory:

```txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
pyjwt==2.8.0
python-jose[cryptography]==3.3.0
python-multipart==0.0.6
passlib[bcrypt]==1.7.4
python-dotenv==1.0.0
psycopg2-binary==2.9.9
```

Install:
```bash
cd /Users/zayaanyousuf/Documents/Amazon\ PPC/saddle/saddle/desktop
pip install -r mobile_requirements.txt
```

---

## Step 2: Create API Server File

Create `mobile_api.py` in your desktop directory:

```python
"""
Mobile API Server
FastAPI REST API for SADDLE AdPulse mobile app
"""

import os
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, status, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from jose import JWTError, jwt
from dotenv import load_dotenv

# Import existing services
from core.auth.service import AuthService
from core.auth.models import User, Role
from core.postgres_manager import PostgresManager

# Load environment
load_dotenv()

# ==========================================
# CONFIGURATION
# ==========================================

# JWT Configuration
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "your-secret-key-change-this-in-production")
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
    allow_origins=["*"],  # TODO: Restrict to mobile app domains in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Services
auth_service = AuthService()
db = PostgresManager(DB_URL)

# ==========================================
# PYDANTIC MODELS (Request/Response)
# ==========================================

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    token: str
    expires_at: str
    user: dict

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

def create_access_token(user: User) -> tuple[str, datetime]:
    """Create JWT token for authenticated user"""
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)

    to_encode = {
        "sub": user.id,
        "email": user.email,
        "org_id": user.organization_id,
        "role": user.role.value if hasattr(user.role, 'value') else str(user.role),
        "exp": expire
    }

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt, expire

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """Verify JWT token and return payload"""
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
    """Convert health score to status badge"""
    if health_score >= 70:
        return "Stable"
    elif health_score >= 40:
        return "Watch"
    else:
        return "At Risk"

def format_relative_time(dt: datetime) -> str:
    """Format datetime as relative time ('2 days ago')"""
    now = datetime.now()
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
    """Health check endpoint"""
    return {"status": "ok", "service": "SADDLE AdPulse Mobile API"}

# ------------------------------------------
# 1. Authentication
# ------------------------------------------

@app.post("/api/auth/login", response_model=LoginResponse)
def login(request: LoginRequest):
    """
    Authenticate user with email and password.
    Returns JWT token for subsequent requests.
    """
    # Call existing auth service
    result = auth_service.sign_in(request.email, request.password)

    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=result.get("error", "Invalid credentials")
        )

    user: User = result["user"]

    # Generate JWT token
    token, expires_at = create_access_token(user)

    return LoginResponse(
        token=token,
        expires_at=expires_at.isoformat() + "Z",
        user={
            "id": user.id,
            "email": user.email,
            "organization_id": user.organization_id,
            "role": user.role.value if hasattr(user.role, 'value') else str(user.role)
        }
    )

# ------------------------------------------
# 2. Get Accounts
# ------------------------------------------

@app.get("/api/accounts", response_model=AccountsResponse)
def get_accounts(token_payload: dict = Depends(verify_token)):
    """
    Get all accounts accessible to the authenticated user.
    Filtered by organization and role-based permissions.
    """
    org_id = token_payload["org_id"]
    user_id = token_payload["sub"]
    user_role = token_payload["role"]

    # Query accounts from database
    query = """
        SELECT
            account_id,
            account_name,
            last_updated,
            -- Calculate health score (simplified - adapt to your logic)
            COALESCE(
                (SELECT AVG(health_score)
                 FROM ppc_snapshot
                 WHERE account_id = aa.account_id
                 AND date >= CURRENT_DATE - INTERVAL '7 days'
                ), 70
            ) as health_score
        FROM amazon_accounts aa
        WHERE organization_id = %s
        AND status = 'ACTIVE'
        ORDER BY account_name;
    """

    rows = db.execute_query(query, (org_id,))

    accounts = []
    for row in rows:
        account_id, name, last_updated, health_score = row

        accounts.append(Account(
            id=str(account_id),
            name=name,
            health_status=calculate_health_status(health_score),
            last_updated=(last_updated or datetime.now()).isoformat() + "Z"
        ))

    return AccountsResponse(accounts=accounts)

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

    # Verify account belongs to user's org
    verify_query = """
        SELECT 1 FROM amazon_accounts
        WHERE account_id = %s AND organization_id = %s;
    """
    if not db.execute_query(verify_query, (account_id, org_id)):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    # Get health score (adapt to your existing logic)
    health_query = """
        SELECT
            AVG(health_score) as avg_health_score
        FROM ppc_snapshot
        WHERE account_id = %s
        AND date >= CURRENT_DATE - INTERVAL '7 days';
    """
    health_rows = db.execute_query(health_query, (account_id,))
    health_score = health_rows[0][0] if health_rows else 70

    # Get week summary
    summary_query = """
        SELECT
            SUM(spend) as total_spend,
            SUM(sales) as total_sales
        FROM ppc_snapshot
        WHERE account_id = %s
        AND date >= CURRENT_DATE - INTERVAL '7 days';
    """
    summary_rows = db.execute_query(summary_query, (account_id,))
    spend, sales = summary_rows[0] if summary_rows else (0, 0)
    roas = (sales / spend) if spend > 0 else 0

    # Get last action (adapt to your action history table)
    action_query = """
        SELECT
            action_type,
            impact_revenue,
            created_at
        FROM action_history
        WHERE account_id = %s
        ORDER BY created_at DESC
        LIMIT 1;
    """
    action_rows = db.execute_query(action_query, (account_id,))

    if action_rows:
        action_type, impact_rev, _ = action_rows[0]
        last_action = LastAction(
            impact="positive" if impact_rev > 0 else "negative",
            description=f"{action_type} improved performance"
        )
    else:
        last_action = LastAction(
            impact="neutral",
            description="No recent actions"
        )

    return HealthResponse(
        health_score=int(health_score),
        health_status=calculate_health_status(health_score),
        week_summary=WeekSummary(
            spend=round(spend, 2),
            sales=round(sales, 2),
            roas=round(roas, 2)
        ),
        last_action=last_action,
        last_updated=datetime.now().isoformat() + "Z"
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

    TODO: Adapt this to use your existing insights/report card logic
    """
    org_id = token_payload["org_id"]

    # Verify account access
    verify_query = """
        SELECT 1 FROM amazon_accounts
        WHERE account_id = %s AND organization_id = %s;
    """
    if not db.execute_query(verify_query, (account_id, org_id)):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    # TODO: Replace with your actual insight generation logic
    # This is a placeholder - integrate with features/report_card.py or similar
    insights = [
        Insight(
            type="positive",
            headline="Strong campaign performance",
            metric="5 campaigns at 3.2x ROAS",
            explanation="Top campaigns exceeding target ROAS"
        ),
        Insight(
            type="positive",
            headline="New keyword opportunities",
            metric="12 search terms ready",
            explanation="High-converting terms for exact match"
        ),
        Insight(
            type="watchout",
            headline="Budget pacing below target",
            metric="65% of monthly budget",
            explanation="May miss revenue goals if not adjusted"
        )
    ]

    return InsightsResponse(
        insights=insights,
        last_updated=datetime.now().isoformat() + "Z"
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

    TODO: Adapt to your action history table structure
    """
    org_id = token_payload["org_id"]

    # Verify account access
    verify_query = """
        SELECT 1 FROM amazon_accounts
        WHERE account_id = %s AND organization_id = %s;
    """
    if not db.execute_query(verify_query, (account_id, org_id)):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    # Query action history (adapt to your table structure)
    impact_query = """
        SELECT
            action_description,
            created_at,
            impact_revenue,
            confidence_level
        FROM action_history
        WHERE account_id = %s
        AND created_at >= CURRENT_DATE - INTERVAL '14 days'
        ORDER BY created_at DESC
        LIMIT 10;
    """

    rows = db.execute_query(impact_query, (account_id,))

    actions = []
    for row in rows:
        action_desc, created_at, impact_rev, confidence = row

        actions.append(ImpactAction(
            action=action_desc[:60],  # Truncate to 60 chars
            date=format_relative_time(created_at),
            impact_summary=f"Estimated ${abs(impact_rev):.0f} revenue impact",
            confidence=confidence or "Medium"
        ))

    return ImpactResponse(
        actions=actions,
        last_updated=datetime.now().isoformat() + "Z"
    )

# ==========================================
# ERROR HANDLERS
# ==========================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return {
        "error": exc.detail,
        "status_code": exc.status_code
    }

# ==========================================
# RUN SERVER
# ==========================================

if __name__ == "__main__":
    import uvicorn

    # Development server
    uvicorn.run(
        "mobile_api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Auto-reload on code changes
        log_level="info"
    )
```

---

## Step 3: Add Environment Variables

Add to your `.env` file:

```bash
# JWT Secret (generate a secure random string in production)
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production

# Database URL (should already exist)
DATABASE_URL=your-postgres-connection-string
# OR
SUPABASE_DB_URL=your-supabase-connection-string
```

**Generate a secure JWT secret:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

## Step 4: Run the API Server

```bash
cd /Users/zayaanyousuf/Documents/Amazon\ PPC/saddle/saddle/desktop

# Start the server
python mobile_api.py
```

The API will be available at: `http://localhost:8000`

**Test it:**
```bash
# Health check
curl http://localhost:8000/

# Interactive API docs (Swagger UI)
open http://localhost:8000/docs
```

---

## Step 5: Test the Endpoints

### Test Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "password": "YourPassword123!"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGc...",
  "expires_at": "2026-01-15T...",
  "user": {
    "id": "...",
    "email": "your-email@example.com",
    "organization_id": "...",
    "role": "OPERATOR"
  }
}
```

### Test Get Accounts (with token)
```bash
TOKEN="your-token-from-login"

curl -X GET http://localhost:8000/api/accounts \
  -H "Authorization: Bearer $TOKEN"
```

### Test All Endpoints via Swagger UI

1. Go to `http://localhost:8000/docs`
2. Click "Authorize" button
3. Enter token: `Bearer your-token-here`
4. Click each endpoint to test interactively

---

## Step 6: Integrate with Mobile App

Update the mobile app to use your backend:

Edit `/mobile/src/services/api.ts`:

```typescript
// Change this line:
const API_BASE_URL = 'http://localhost:8000'; // For development

// In production:
const API_BASE_URL = 'https://your-production-domain.com';
```

**Disable mock mode** by removing/commenting out the mock code blocks in `api.ts`.

---

## Step 7: Adapt to Your Existing Logic

The example implementation uses **placeholder queries**. You need to adapt these sections to use your actual business logic:

### 7.1 Health Score Calculation

**Current (placeholder):**
```python
health_query = """
    SELECT AVG(health_score) FROM ppc_snapshot
    WHERE account_id = %s AND date >= CURRENT_DATE - INTERVAL '7 days';
"""
```

**Action:** Replace with your actual health score calculation from `features/report_card.py` or wherever you calculate it.

### 7.2 Insights Generation

**Current (placeholder):**
```python
insights = [
    Insight(type="positive", headline="Strong performance", ...),
    # ... hardcoded examples
]
```

**Action:** Replace with your actual insight generation logic. Look for code in:
- `features/report_card.py`
- `features/assistant.py`
- Any analysis functions you have

### 7.3 Impact Actions

**Current (placeholder):**
```python
impact_query = """
    SELECT action_description, created_at, impact_revenue, confidence_level
    FROM action_history ...
"""
```

**Action:**
- Verify your action history table name (might be `action_log`, `optimization_history`, etc.)
- Adapt column names to match your schema
- Add impact calculation logic if not stored

### 7.4 Account Access Control

**Current (basic):**
```python
verify_query = """
    SELECT 1 FROM amazon_accounts
    WHERE account_id = %s AND organization_id = %s;
"""
```

**Action:** Enhance with your existing permission logic from `core/auth/permissions.py`.

---

## Step 8: Production Deployment

### Option A: Deploy on Same Server as Desktop App

```bash
# Run with production settings
uvicorn mobile_api:app --host 0.0.0.0 --port 8000 --workers 4
```

### Option B: Use Gunicorn (Recommended for Production)

```bash
pip install gunicorn

# Run with Gunicorn
gunicorn mobile_api:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Option C: Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM python:3.10-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "mobile_api:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Option D: Cloud Platforms

- **Railway:** Connect GitHub repo, auto-deploy
- **Render:** Free tier available, easy setup
- **Heroku:** Simple deployment
- **AWS/GCP:** For production scale

---

## Step 9: Enable HTTPS (Required for Mobile)

Mobile apps require HTTPS. Options:

### Option A: Use Cloudflare Tunnel (Free)
```bash
# Install cloudflared
brew install cloudflared

# Create tunnel
cloudflared tunnel create saddle-mobile-api

# Run tunnel
cloudflared tunnel --url http://localhost:8000
```

### Option B: Use Ngrok (Development)
```bash
ngrok http 8000
```

### Option C: Reverse Proxy (Production)

Use Nginx with Let's Encrypt SSL certificate.

---

## Step 10: Database Adjustments (If Needed)

### Add Action History Table (If Missing)

```sql
CREATE TABLE IF NOT EXISTS action_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id TEXT NOT NULL,
    action_type TEXT NOT NULL,
    action_description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    impact_revenue DECIMAL(10,2),
    confidence_level TEXT,

    FOREIGN KEY (account_id) REFERENCES amazon_accounts(account_id)
);

CREATE INDEX idx_action_history_account ON action_history(account_id, created_at DESC);
```

### Add Health Score Column (If Missing)

```sql
ALTER TABLE ppc_snapshot
ADD COLUMN IF NOT EXISTS health_score DECIMAL(5,2);
```

---

## Testing Checklist

- [ ] **Login endpoint** returns valid JWT token
- [ ] **Token verification** works for protected endpoints
- [ ] **401 error** returned for invalid/expired tokens
- [ ] **Accounts endpoint** returns accounts filtered by org
- [ ] **Health endpoint** returns correct metrics
- [ ] **Insights endpoint** returns max 3 insights
- [ ] **Impact endpoint** returns last 14 days of actions
- [ ] **404 errors** for non-existent accounts
- [ ] **CORS** allows requests from mobile app
- [ ] **HTTPS** enabled for production

---

## Troubleshooting

### Issue: "JWT token expired"
**Solution:** Increase `ACCESS_TOKEN_EXPIRE_DAYS` or implement refresh tokens.

### Issue: "Account not found" for valid accounts
**Solution:** Check organization filtering query matches your schema.

### Issue: "Connection refused" from mobile
**Solution:**
- Ensure server is running on `0.0.0.0` (not `127.0.0.1`)
- Check firewall settings
- Use HTTPS with valid certificate

### Issue: "CORS error"
**Solution:** Update `allow_origins` in CORS middleware to include mobile app domain.

---

## Next Steps

1. **Implement the 5 endpoints** using the code above as template
2. **Adapt queries** to match your database schema
3. **Integrate existing business logic** from your Python services
4. **Test locally** with Postman or cURL
5. **Update mobile app** to point to your backend
6. **Deploy to production** with HTTPS
7. **Test end-to-end** with mobile app

---

## Support Resources

- **FastAPI Docs:** https://fastapi.tiangolo.com/
- **JWT Auth Tutorial:** https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/
- **Your existing code:** Check `core/` directory for business logic to reuse

---

**Questions?** The mobile app is ready and waiting for your backend. Once these 5 endpoints are live, everything will work end-to-end!
