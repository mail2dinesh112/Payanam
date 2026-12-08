################################################
# Author                : DINESHKUMAR A
# Created Date          : 09th MAY, 2026
# Last Date Modified    : 09th MAY, 2026
# Last Modified By      : DINESHKUMAR A
# Description           : This file is used to define the common routes.
################################################

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Importing API routes
from api.trip.trip import router as trip_router
from api.participants.participant import router as participant_router
from api.expenses.expense import router as expense_router
from api.itinerary.itinerary import router as itinerary_router
from api.maps.map import router as map_router
from api.dashboard.dashboard import router as dashboard_router




environ = os.getenv("APP_ENV")
is_swagger = os.getenv(f"IS_SWAGGER_ENABLED")
servers = []
cors_allow_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ALLOW_ORIGINS", "").split(",")
    if origin.strip()
]

if not cors_allow_origins and environ == "development":
    cors_allow_origins = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8000",
    ]

if environ == "development" and is_swagger == "True":
    servers = [
        {"url": "http://localhost:8000", "description": "localhost"},
    ]


# Initialize FastAPI application
app = FastAPI(
    title="PAYANAM API",
    version="0.0.1",
    description="💰 PAYANAM API - Interactions with FastAPI 🚀",
    docs_url=None if is_swagger == "False" else "/api/docs",
    redoc_url=None if is_swagger == "False" else "/api/redoc",
    openapi_url=None if is_swagger == "False" else "/api/openapi.json",
    servers=servers,
    openapi_tags=[
        {
            "name": "Unauthorized API",
            "description": " 🚫 Access Control-> Open to the public, no authentication required, Security-> No security restrictions, Usage-> Used for public information like weather, news, or open search APIs",
        },
        {
            "name": "Authorized API",
            "description": "   🔐 Access Control-> Requires authentication (JWT, OAuth, API key), Security-> Enforces user identity and permissions, Usage-> Used for protected operations like user data, payments, or admin tasks",
        }
    ],
)

# Include API routes
app.include_router(trip_router)
app.include_router(participant_router)
app.include_router(expense_router)
app.include_router(itinerary_router)
app.include_router(map_router)
app.include_router(dashboard_router)



# APP Events
@app.on_event("startup")
def startup_event():
    print("Application started with FastAPI.")

@app.on_event("shutdown")
def shutdown_event():
    print("Application shutdown.")



# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_allow_origins,
    allow_credentials=bool(cors_allow_origins),
    allow_methods=["*"],
    allow_headers=["*"],
)
