from fastapi import FastAPI, UploadFile, File, Header, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import cv2
import numpy as np
import tensorflow as tf
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SIRS AI Service")

# Security: Shared Secret Key
API_KEY = os.getenv("SIRS_AI_KEY", "super-secret-key")

def verify_api_key(x_api_key: Optional[str] = Header(None)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Forbidden: Invalid API Key")
    return x_api_key

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Laravel IP
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model (Placeholder for EfficientNet)
# model = tf.keras.applications.EfficientNetB0(weights='imagenet')

@app.get("/")
async def root():
    return {"status": "SIRS AI Service is running"}

@app.post("/classify", dependencies=[Depends(verify_api_key)])
async def classify_image(file: UploadFile = File(...)):
    # Read image
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image file")

    # Preprocessing
    img_resized = cv2.resize(img, (224, 224))
    img_array = tf.keras.preprocessing.image.img_to_array(img_resized)
    img_batch = np.expand_dims(img_array, axis=0)
    img_preprocessed = tf.keras.applications.efficientnet.preprocess_input(img_batch)

    # Prediction (Simulated for now)
    # predictions = model.predict(img_preprocessed)
    # result = tf.keras.applications.efficientnet.decode_predictions(predictions, top=1)[0]
    
    # Mock response for SIRS
    return {
        "filename": file.filename,
        "classification": "Infrastructure Damage",
        "confidence": 0.95,
        "details": {
            "severity": "High",
            "type": "Road Crack"
        }
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
