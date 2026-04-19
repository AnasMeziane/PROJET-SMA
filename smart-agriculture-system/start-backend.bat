@echo off
echo ========================================
echo   Smart Agriculture - Backend Server
echo   CropCareAI + FastAPI
echo ========================================
echo.
echo Demarrage du serveur backend sur http://localhost:8000
echo Documentation API: http://localhost:8000/docs
echo.
echo Appuyez sur CTRL+C pour arreter le serveur
echo.

cd sma-backend
python -m uvicorn app.main:app --reload --port 8000
