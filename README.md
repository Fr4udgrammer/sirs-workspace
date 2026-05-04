# SIRS - Smart Incident Reporting System

This is a multi-service workspace for the SIRS project.

## Services

- **[sirs-backend](./sirs-backend)**: Laravel 11.x with Sanctum, Spatie Permission, and Activity Log.
- **[sirs-web](./sirs-backend/resources/js)**: React + Inertia.js (located within backend resources).
- **[sirs-mobile](./sirs-mobile)**: React Native + Expo.
- **[sirs-ai](./sirs-ai)**: Python FastAPI + TensorFlow (EfficientNet).

## Getting Started

1. **Backend**:
   ```bash
   cd sirs-backend
   composer install
   npm install
   php artisan migrate
   php artisan serve
   ```

2. **AI Service**:
   ```bash
   cd sirs-ai
   ./venv/Scripts/activate
   pip install -r requirements.txt
   python main.py
   ```

3. **Mobile**:
   ```bash
   cd sirs-mobile
   npm install
   npx expo start
   ```
