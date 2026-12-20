from fastapi.middleware.cors import CORSMiddleware
from monitoring.system_health import get_system_health
from deadlock.detection import detect_deadlock
from deadlock.bankers import bankers
from memory.lru import lru
from memory.fifo import fifo
from scheduler.round_robin import round_robin
from scheduler.sjf import sjf
from scheduler.fcfs import fcfs
from monitoring.process_tree import get_process_tree
from fastapi import FastAPI
import psutil

from monitoring.process_monitor import get_processes

app = FastAPI(
    title="ProcessPilot",
    description="Linux Process Monitoring and Management",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://16.16.76.9:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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

@app.get("/api/process-tree")
def process_tree():
    return get_process_tree()

@app.post("/api/scheduler/fcfs")
def run_fcfs(processes: list[dict]):
    return fcfs(processes)

@app.post("/api/scheduler/sjf")
def run_sjf(processes: list[dict]):
    return sjf(processes)

@app.post("/api/scheduler/round-robin")
def run_round_robin(payload: dict):
    return round_robin(
        payload["processes"],
        payload["quantum"]
    )

@app.post("/api/memory/fifo")
def run_fifo(payload: dict):
    return fifo(
        payload["reference_string"],
        payload["frame_count"]
    )

@app.post("/api/memory/lru")
def run_lru(payload: dict):
    return lru(
        payload["reference_string"],
        payload["frame_count"]
    )

@app.post("/api/deadlock/bankers")
def run_bankers(payload: dict):
    return bankers(
        payload["available"],
        payload["allocation"],
        payload["maximum"],
        payload.get("process_names")
    )

@app.post("/api/deadlock/detection")
def run_deadlock_detection(payload: dict):
    return detect_deadlock(
        payload["available"],
        payload["allocation"],
        payload["request"],
        payload.get("process_names")
    )


@app.get("/api/system/health")
def system_health():
    return get_system_health()
