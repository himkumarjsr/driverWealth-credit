# DriverWealth Credit Platform

AI-powered credit assessment for Grab driver-partners. Three experiences:

- **Public landing** (`/`) — problem, structured vs unstructured data, system design
- **Driver app** (`/login`, `/dashboard`, `/loan/*`) — onboarding, dashboard, loan application
- **Credit officer portal** (`/admin`) — loan queue and LLM assessments

## Quick start

### Backend

```bash
cd driverwealth-credit
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
# Edit backend/.env with GROQ_API_KEY and/or AWS Bedrock credentials
python -m uvicorn backend.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Demo credentials

| Role | Credentials |
|------|-------------|
| Budi (critical) | ID001 / B1234XYZ |
| Priya (stable) | SG002 / SKB5678Y |
| Sari (medical) | ID002 / D5678ABC |
| Credit officer | password: `admin123` |

Pre-seeded loan applications appear in the admin queue.

## Models

- **Assessment**: `qwen.qwen3-235b-a22b-2507-v1:0` (AWS Bedrock)
- **Onboarding chat**: `qwen.qwen3-32b-v1:0`
- **Dev fallback**: Groq `llama-3.3-70b-versatile`
