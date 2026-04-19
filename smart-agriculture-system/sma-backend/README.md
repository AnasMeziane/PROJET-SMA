# Smart Agriculture Backend

## Prerequisites
- Python 3.11+
- MySQL (or compatible server) with a database named `smart_agriculture`
- The Python packages listed in `venv` (FastAPI, SQLAlchemy, PyMySQL) installed in your environment

## Configure environment variables
1. Copy `.env.example` to `.env` under `sma-backend/`.
2. Update the connection credentials to match your database server. The backend charge automatiquement ce fichier `.env` au démarrage, il n'est donc pas nécessaire d'exporter les variables dans votre shell.

| Variable | Description |
| --- | --- |
| `DB_USER` | Database user with access to `smart_agriculture`. |
| `DB_PASSWORD` | Password for the user. Leave empty for auth-less setups. |
| `DB_HOST` | Hostname or IP of the MySQL server. |
| `DB_PORT` | MySQL port. Defaults to `3306` (XAMPP utilise souvent `3308`). |
| `DB_NAME` | Target database name (defaults to `smart_agriculture`). |

## Run the API locally
```bash
cd sma-backend
# activate your virtualenv if needed
uvicorn app.main:app --reload
```
## Runer le projet Backend
```
venv\Scripts\python -m uvicorn app.main:app --reload
```
## Tester les api FASTAPI (SWAGER)
http://127.0.0.1:8000/docs


The server performs a SQL `SELECT 1` during startup to ensure the connection works. A dedicated endpoint is provided at `GET /health/db` for runtime checks.
