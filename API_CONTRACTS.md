# API Contract Documentation

**Mobile App → Python Backend**

This document defines the REST API contracts that the mobile React Native app expects from the Python backend. The backend team should implement these endpoints to expose the existing business logic.

---

## Authentication

### POST `/api/auth/login`

Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_at": "2026-01-09T21:30:00Z",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "organization_id": "org-123",
    "role": "OPERATOR"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Invalid credentials"
}
```

**Implementation Notes:**
- Adapt existing `core/auth/service.py::sign_in()` method
- Generate JWT token instead of using session state
- Token should contain user_id, org_id, role, and expiration
- Token expiration: 7 days recommended

---

## Accounts

### GET `/api/accounts`

Fetch all accounts accessible to the authenticated user.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "accounts": [
    {
      "id": "acc-001",
      "name": "Brand Store USA",
      "health_status": "Stable",
      "last_updated": "2026-01-08T15:30:00Z"
    },
    {
      "id": "acc-002",
      "name": "Brand Store EU",
      "health_status": "Watch",
      "last_updated": "2026-01-08T14:00:00Z"
    }
  ]
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Invalid or expired token"
}
```

**Implementation Notes:**
- Query `amazon_accounts` table filtered by user's organization
- Apply role-based access control (use existing permissions logic)
- Calculate `health_status` from existing health score logic:
  - Stable: health_score >= 70
  - Watch: health_score 40-69
  - At Risk: health_score < 40
- Use account's `last_updated` or `last_sync` timestamp

---

## Account Health

### GET `/api/accounts/:id/health`

Fetch health overview for a specific account.

**Headers:**
```
Authorization: Bearer {token}
```

**Path Parameters:**
- `id`: Account ID (string)

**Response (200 OK):**
```json
{
  "health_score": 78,
  "health_status": "Stable",
  "week_summary": {
    "spend": 12450.00,
    "sales": 31200.00,
    "roas": 2.51
  },
  "last_action": {
    "impact": "positive",
    "description": "Bid increases improved ROAS by 0.3x"
  },
  "last_updated": "2026-01-08T15:30:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Account not found"
}
```

**Implementation Notes:**
- Reuse existing health score calculation logic
- `week_summary`: Aggregate last 7 days from `ppc_snapshot` table
- `last_action`: Query most recent action from action history with calculated impact
- `impact` values: "positive" (↑), "negative" (↓), "neutral" (—)
- Ensure user has permission to view this account (role-based filtering)

---

## Insights

### GET `/api/accounts/:id/insights`

Fetch key insights for a specific account.

**Headers:**
```
Authorization: Bearer {token}
```

**Path Parameters:**
- `id`: Account ID (string)

**Response (200 OK):**
```json
{
  "insights": [
    {
      "type": "positive",
      "headline": "Top campaigns performing above target",
      "metric": "5 campaigns at 3.2x ROAS",
      "explanation": "These campaigns are driving profitable growth and should be scaled."
    },
    {
      "type": "positive",
      "headline": "Search term harvest opportunities identified",
      "metric": "12 new terms ready",
      "explanation": "High-converting search terms can be added as exact match keywords."
    },
    {
      "type": "watchout",
      "headline": "Budget pacing behind target",
      "metric": "65% of monthly budget spent",
      "explanation": "Campaign spend is lagging - may miss monthly revenue goals."
    }
  ],
  "last_updated": "2026-01-08T15:30:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Account not found"
}
```

**Implementation Notes:**
- Max 3 insights: 2 positives + 1 watchout
- Generate insights from existing analysis logic (features/report_card.py or similar)
- Priority order:
  1. Critical watchouts (urgent issues)
  2. Top positive signals (strong performers)
  3. Harvest/negative opportunities
- Keep text concise:
  - `headline`: Max 60 chars
  - `metric`: Max 40 chars
  - `explanation`: Max 80 chars
- If no significant insights, return empty array

---

## Impact

### GET `/api/accounts/:id/impact`

Fetch recent optimization actions and their impact.

**Headers:**
```
Authorization: Bearer {token}
```

**Path Parameters:**
- `id`: Account ID (string)

**Response (200 OK):**
```json
{
  "actions": [
    {
      "action": "Increased bids on 15 high-ROAS keywords",
      "date": "2 days ago",
      "impact_summary": "Estimated +$450 revenue, ROAS improved from 2.1x to 2.4x",
      "confidence": "High"
    },
    {
      "action": "Added 8 negative keywords to Campaign Alpha",
      "date": "5 days ago",
      "impact_summary": "Reduced wasted spend by $120, improved CTR by 0.3%",
      "confidence": "Medium"
    }
  ],
  "last_updated": "2026-01-08T15:30:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Account not found"
}
```

**Implementation Notes:**
- Query action history table (last 14 days only)
- Max 10 actions, sorted by date (newest first)
- Calculate impact from before/after metrics in `ppc_snapshot`
- `date`: Use relative time ("2 days ago", "1 week ago")
- `confidence`: Based on data completeness and statistical significance
  - High: >7 days of post-action data
  - Medium: 3-7 days of post-action data
- Keep text concise:
  - `action`: Max 60 chars
  - `impact_summary`: Max 80 chars

---

## Error Handling

All endpoints should return appropriate HTTP status codes:

- **200 OK**: Success
- **400 Bad Request**: Invalid request parameters
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: User lacks permission for this resource
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

All error responses should follow this format:
```json
{
  "error": "Brief error message",
  "message": "Optional detailed explanation"
}
```

---

## Security & Rate Limiting

1. **JWT Token Validation**:
   - Validate token signature on every request
   - Check token expiration
   - Extract user_id and verify against database

2. **Role-Based Access Control**:
   - Apply existing permission logic from `core/auth/permissions.py`
   - Ensure users can only access accounts in their organization
   - Respect account-level overrides for VIEWER/OPERATOR roles

3. **Rate Limiting** (Recommended):
   - 100 requests per minute per user
   - 10 requests per second per user
   - Return `429 Too Many Requests` if exceeded

4. **HTTPS Only**:
   - All API calls must use HTTPS in production
   - HTTP allowed only in local development

---

## Development Notes

### Backend Implementation Checklist

1. **Create FastAPI/Flask REST API wrapper** (recommended: FastAPI)
2. **Implement JWT authentication middleware**
3. **Create endpoint handlers** that call existing service methods:
   - Auth: Wrap `core/auth/service.py`
   - Accounts: Query `amazon_accounts` table
   - Health: Aggregate from `ppc_snapshot`
   - Insights: Generate from existing analysis logic
   - Impact: Query action history with calculated metrics

4. **No business logic changes required** - just expose existing functionality via REST

### Mobile App Development Notes

- Mobile app uses mock data during development (see `src/services/mockData.ts` - to be created)
- API base URL is configurable (dev vs production)
- All API calls include retry logic (2 retries, 2-second delay)
- 15-second timeout per request
- Token stored in AsyncStorage (secure, encrypted on device)
- 401 responses trigger automatic logout and redirect to login

---

## Testing the API

Use tools like Postman or cURL to test endpoints:

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123!"}'

# Get accounts (replace TOKEN with actual token from login)
curl -X GET http://localhost:8000/api/accounts \
  -H "Authorization: Bearer TOKEN"

# Get account health
curl -X GET http://localhost:8000/api/accounts/acc-001/health \
  -H "Authorization: Bearer TOKEN"
```

---

## Future Enhancements (Out of Scope for v1.0)

- Push notifications for critical alerts
- Refresh tokens for extended sessions
- GraphQL API for more flexible queries
- Webhooks for real-time updates
- OAuth2 integration for third-party apps

---

**Document Version**: 1.0
**Last Updated**: 2026-01-08
**Contact**: Backend team should implement these endpoints and update this document with actual production URLs
