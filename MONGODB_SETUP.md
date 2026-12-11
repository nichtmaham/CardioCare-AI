# Phase 1: MongoDB migration

1. Create a free Atlas cluster at https://www.mongodb.com/atlas or use a local MongoDB server.
2. In Atlas create a database user with readWrite access to cardiocare and allow your current IP under Network Access. Do not allow all IPs. Copy the Python driver URI from Connect > Drivers. URL-encode special characters in credentials.
3. In the project root copy .env.example to .env and replace MONGODB_URI with the actual URI. Keep MONGODB_DB=cardiocare. Never commit .env.
4. Install Python 3.11/3.12 and Node.js. In PowerShell at the root: `py -3.12 -m venv .venv`, then `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`, then `.\.venv\Scripts\python.exe check_database.py`, then `.\.venv\Scripts\python.exe app.py`.
5. In a second terminal: `cd frontend`, `npm ci`, `npm run dev`. Open http://localhost:5173.
6. Create a demo account, submit a synthetic assessment, log out, log in and verify history persists. Create another account and verify the first account's history is inaccessible. Verify in Atlas Browse Collections or Compass.

Collections and indexes are created automatically on the first database access. Sessions expire after 24 hours; passwords and session tokens are hashed. Existing SQLite records are NOT imported; keep a secure backup if needed. This is an academic prototype for synthetic data only. Model scores are not calibrated clinical risk. Live MongoDB and frontend runtime tests remain pending.
