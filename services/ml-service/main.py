import time
import logging
import joblib
import pandas as pd
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from schemas import PredictRequest, PredictResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ml_models = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        model = joblib.load("models/wari_delta_forecaster.joblib")
        ml_models["forecaster"] = model
        logger.info("Successfully loaded GradientBoostingRegressor pipeline.")
    except Exception as e:
        logger.error(f"Failed to load model artifact: {e}")
    yield
    # Shutdown
    ml_models.clear()

app = FastAPI(title="WariPlus ML Service", lifespan=lifespan)

@app.get("/health")
def health_check():
    if "forecaster" not in ml_models:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {"status": "healthy", "model_loaded": True}

@app.get("/model-info")
def model_info():
    return {
        "model_type": "GradientBoostingRegressor (Pipeline)",
        "target": "delta_density_15",
        "expected_features_count": 43,
        "metrics": {
            "MAE": 0.027885,
            "RMSE": 0.037709,
            "R2": 0.975986
        },
        "dependencies": {
            "scikit-learn": "1.6.1",
            "pandas": "^2.2.0"
        }
    }

@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    if "forecaster" not in ml_models:
        raise HTTPException(status_code=503, detail="Model unavailable")
        
    start_time = time.time()
    
    try:
        model = ml_models["forecaster"]
        # Convert validated Pydantic model to a single-row DataFrame
        data_dict = request.model_dump()
        df = pd.DataFrame([data_dict])
        
        # Enforce exact column order from the trained pipeline
        if hasattr(model, "feature_names_in_"):
            df = df[list(model.feature_names_in_)]

        pred_delta = float(model.predict(df)[0])
        pred_future = request.observed_density_per_m2 + pred_delta
        
        # Prevent negative densities
        pred_future = max(0.0, pred_future)
        
        inference_time_ms = (time.time() - start_time) * 1000
        
        return PredictResponse(
            predicted_delta_density_15=pred_delta,
            predicted_density_t_plus_15=pred_future,
            inference_time_ms=inference_time_ms,
            model_version="1.0.0"
        )
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
