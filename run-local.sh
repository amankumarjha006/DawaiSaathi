#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
VENV_DIR="$BACKEND_DIR/.venv"
FRONTEND_DIR="$ROOT_DIR/frontend"

if [ ! -d "$VENV_DIR" ]; then
  echo "[1/3] Creating Python backend/.venv..."
  python3 -m venv "$VENV_DIR"
fi

if [ -x "$VENV_DIR/bin/python" ]; then
  VENV_PY="$VENV_DIR/bin/python"
else
  VENV_PY="$VENV_DIR/Scripts/python.exe"
fi

echo "[1/3] Ensuring Python packages in backend/.venv..."
"$VENV_PY" -c "import fastapi, uvicorn" 2>/dev/null || "$VENV_PY" -m pip install -r "$BACKEND_DIR/requirements.txt"

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo "[2/3] Installing frontend dependencies..."
  (cd "$FRONTEND_DIR" && npm install)
fi

echo "[3/3] Starting Backend (http://localhost:8000) and Frontend (http://localhost:3000)..."
(cd "$BACKEND_DIR" && "$VENV_PY" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload) &
BACK_PID=$!

(cd "$FRONTEND_DIR" && npm run dev) &
FRONT_PID=$!

cleanup() {
  echo ""
  echo "Stopping Dawai Saathi servers..."
  kill "$BACK_PID" "$FRONT_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

wait
