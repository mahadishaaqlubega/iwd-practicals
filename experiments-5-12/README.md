# Intelligent Web Dashboard (IWD Experiments 5 to 12)

Full-stack app: **React + Vite** frontend, **Flask** REST API, **MongoDB** database.
Student: Lubega Mahad Ishaaq (92400198030), 01AL0501 Intelligent Web Designing.

## Live demo
- Website (Vercel): https://iwd-dashboard-lubega.vercel.app
- API (Render): https://iwd-dashboard-api.onrender.com/api/health (free instance, the first request after a pause can take up to a minute)

## Features
| Page | Experiment | What it does |
|---|---|---|
| Sentiment | 5, 6, 9 | Text or voice input, VADER sentiment model in Flask, result saved to MongoDB |
| Dashboard | 7 | Stat cards, line and bar charts (Chart.js), model metrics and confusion matrix from `/api/stats` |
| Image | 8 | Image upload (multipart/form-data), validated and classified with Pillow |
| History | 10 | MongoDB CRUD: list, filter, correct a label (update), delete |

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | API and database status |
| POST | /api/sentiment | `{ "text": "...", "source": "typed" or "speech" }` |
| POST | /api/classify | form field `image` (JPEG/PNG/WEBP, up to 5 MB) |
| GET | /api/predictions | `?type=sentiment` or `image`, `?limit=50` |
| PATCH | /api/predictions/:id | `{ "label": "positive" }` |
| DELETE | /api/predictions/:id | remove a record |
| GET | /api/stats | counts, daily trend, model accuracy, precision, recall, F1, confusion matrix |

## Run locally (Windows)
Requirements: Python 3.13, Node.js 20+, and MongoDB (Atlas cluster or a local server on `localhost:27017`).

0. For Atlas, copy the database user's password in Atlas, then double-click `0_set_mongo_uri.bat`. It builds the connection string, saves it to `backend\.env` (ignored by Git) and clears the clipboard.

1. Double-click `1_setup.bat` (creates the Python virtual environment and runs `npm install`).
2. Double-click `2_start_backend.bat` (Flask on http://127.0.0.1:5000).
3. Double-click `3_start_frontend.bat` (React on http://localhost:5173). In development Vite forwards `/api` to Flask, so no frontend `.env` is needed. The script calls `node node_modules\vite\bin\vite.js` directly because `npm run` fails when the folder path contains `&`.

Manual commands:
```
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
flask --app app run --debug --port 5000

cd frontend
npm install
npm run dev
```

## Docker (Experiment 11)
```
docker compose up --build
```
MongoDB, the API (port 5000) and the built frontend (port 8080) start together.

## Deployment (Experiment 12)
- Database: MongoDB Atlas, connection string in `MONGO_URI`.
- API: Render, using `render.yaml` (root `experiments-5-12/backend`, gunicorn start command).
- Frontend: Vercel, root `experiments-5-12/frontend`, environment variable `VITE_API_URL=https://<api>/api`.
- Set `FRONTEND_ORIGIN` on the API to the Vercel URL so CORS only allows the real frontend.
