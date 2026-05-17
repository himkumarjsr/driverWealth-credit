from . import env  # noqa: F401

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers.admin import router as admin_router
from .routers.auth import router as auth_router
from .routers.driver import router as driver_router
from .routers.external_apis import router as external_router
from .routers.paperclip import router as paperclip_router
from .routers.loans import router as loans_router
from .routers.onboarding import router as onboarding_router

app = FastAPI(title="DriverWealth Credit Intelligence API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(driver_router)
app.include_router(onboarding_router)
app.include_router(loans_router)
app.include_router(admin_router)
app.include_router(external_router)
app.include_router(paperclip_router)


@app.get("/api/health")
async def health():
    from .ai.llm_factory import get_llm

    _, chat_p = get_llm(use_case="chat", max_tokens=10)
    _, asmt_p = get_llm(use_case="assessment", max_tokens=10)
    return {
        "status": "ok",
        "chat_model": chat_p,
        "assessment_model": asmt_p,
        "version": "2.0.0",
        "agent": "tool_calling",
    }
