from fastapi import FastAPI
import psutil

from monitoring.process_monitor import get_processes

app = FastAPI(
    title="ProcessPilot",
    description="Linux Process Monitoring and Management",
    version="1.0.0",
)


@app.get("/")
def home():
    return {"message": "ProcessPilot is running", "status": "success"}


@app.get("/api/processes")
def processes():
    return get_processes()


@app.get("/api/system")
def system_info():
    memory = psutil.virtual_memory()
    return {
        "cpu_percent": psutil.cpu_percent(interval=0.5),
        "memory": {
            "total_mb": round(memory.total / (1024 * 1024), 2),
            "available_mb": round(memory.available / (1024 * 1024), 2),
            "used_mb": round(memory.used / (1024 * 1024), 2),
            "percent": memory.percent,
        },
        "cpu_count": psutil.cpu_count(),
    }
