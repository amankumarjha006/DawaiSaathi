#!/usr/bin/env python3
"""
Dawai Saathi — Simultaneous Local Launcher
==========================================
Creates/uses `backend/.venv` for Python backend dependencies, ensures frontend
dependencies are installed, and starts both the FastAPI backend (port 8000)
and Vite frontend (port 3000) simultaneously on localhost.

Usage:
    python run_local.py
"""

from __future__ import annotations

import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
VENV_DIR = BACKEND_DIR / ".venv"
FRONTEND_DIR = ROOT_DIR / "frontend"


def load_dotenv() -> None:
    """Load optional root .env variables into process environment."""
    env_file = ROOT_DIR / ".env"
    if not env_file.is_file():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[len("export "):].strip()
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and not os.environ.get(key):
            os.environ[key] = value


def get_venv_python() -> Path:
    if os.name == "nt":
        return VENV_DIR / "Scripts" / "python.exe"
    return VENV_DIR / "bin" / "python"


def ensure_venv() -> Path:
    venv_python = get_venv_python()
    if not venv_python.exists():
        print("[1/3] Creating Python virtual environment (backend/.venv)...")
        subprocess.run([sys.executable, "-m", "venv", str(VENV_DIR)], check=True)

    check = subprocess.run(
        [str(venv_python), "-c", "import fastapi, uvicorn"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if check.returncode != 0:
        print("[1/3] Installing backend requirements into backend/.venv...")
        subprocess.run(
            [str(venv_python), "-m", "pip", "install", "-r", str(BACKEND_DIR / "requirements.txt")],
            check=True,
        )
    else:
        print("[1/3] Python backend/.venv packages ready.")

    return venv_python


def ensure_frontend() -> str:
    npm_cmd = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm_cmd:
        raise RuntimeError("npm was not found on PATH. Please install Node.js 18+.")

    if not (FRONTEND_DIR / "node_modules").exists():
        print("[2/3] Installing frontend npm dependencies...")
        subprocess.run([npm_cmd, "install"], cwd=str(FRONTEND_DIR), check=True)
    else:
        print("[2/3] Frontend node_modules ready.")

    return npm_cmd


def terminate_process(proc: subprocess.Popen | None) -> None:
    if proc is None or proc.poll() is not None:
        return
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
    except Exception:
        proc.terminate()


def main() -> int:
    print("=== Dawai Saathi — Local Launcher ===")
    load_dotenv()
    venv_python = ensure_venv()
    npm_cmd = ensure_frontend()

    print("[3/3] Starting Backend (http://localhost:8000) & Frontend (http://localhost:3000)...")
    print("Press Ctrl+C to stop both servers.\n")

    popen_kwargs: dict = {}
    if os.name != "nt":
        popen_kwargs["preexec_fn"] = os.setsid

    backend_proc = subprocess.Popen(
        [
            str(venv_python),
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            "8000",
            "--reload",
        ],
        cwd=str(BACKEND_DIR),
        **popen_kwargs,
    )

    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=str(FRONTEND_DIR),
        **popen_kwargs,
    )

    try:
        while True:
            if backend_proc.poll() is not None:
                print(f"Backend exited with code {backend_proc.returncode}.")
                return backend_proc.returncode or 1
            if frontend_proc.poll() is not None:
                print(f"Frontend exited with code {frontend_proc.returncode}.")
                return frontend_proc.returncode or 1
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping Dawai Saathi servers...")
        return 0
    finally:
        terminate_process(frontend_proc)
        terminate_process(backend_proc)
        print("Stopped.")


if __name__ == "__main__":
    raise SystemExit(main())
