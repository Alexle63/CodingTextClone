# Contract Mini-Manager — Starter Kit

A minimal starter for a 30-minute coding test:
- **Backend:** FastAPI + SQLite (portable file DB)
- **Frontend:** React + Vite
- **Features to implement:** create, list (with filter/search), update status

## Prereqs
- Node 18+ and npm
- Python 3.10+

## How to run

### 1) Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Health check: http://localhost:8000/health

### 2) Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

## Notes for the Candidate
- Persist contracts in SQLite (`backend/contracts.db`).
- Implement:
  - Add a contract.
  - List contracts with `status` filter and free-text search (`q` over title/counterparty).
  - Update status from the UI.
- Stretch goals (optional): auto-expire by end_date, CSV export, simple validation, AI notes summary endpoint.

## Features implemented
- Contracts persist
- Add-a-contract button and endpoint
- Dropdown filter and free-text search, using like %q% query
- Status changes from the UI works upon change/submit
- Additional things added:
 - Added a delete button with corresponding endpoint
 - Added validation for Title and Counterparty fields
 - Added archival status, and filtering for all unarchived vs archived items
 - Added ID column in-case of duplicate Titles/counterparties
 - Added end_date date picker when creating a new contract 
   - client-side validation for year range 2025-2100
   - defaults to today's date
 - Added end_date column
 - Added functionality to auto-expire contracts by end_dates
 - Added button to download as csv

Good luck!
