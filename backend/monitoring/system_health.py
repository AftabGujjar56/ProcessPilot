
import psutil
from datetime import datetime


def get_system_health():

    # CPU usage
    cpu_usage = psutil.cpu_percent(interval=1)

    # RAM information
    memory = psutil.virtual_memory()

    # Disk information
    disk = psutil.disk_usage("/")

    # Process count
    process_count = len(psutil.pids())

    # Determine system health
    if cpu_usage >= 90 or memory.percent >= 90 or disk.percent >= 90:
        status = "Critical"

    elif cpu_usage >= 75 or memory.percent >= 75 or disk.percent >= 75:
        status = "Warning"

    else:
        status = "Healthy"

    return {
        "timestamp": datetime.now().isoformat(),

        "system_status": status,

        "cpu": {
            "usage_percent": cpu_usage
        },

        "memory": {
            "total_gb": round(memory.total / (1024 ** 3), 2),
            "used_gb": round(memory.used / (1024 ** 3), 2),
            "available_gb": round(memory.available / (1024 ** 3), 2),
            "usage_percent": memory.percent
        },

        "disk": {
            "total_gb": round(disk.total / (1024 ** 3), 2),
            "used_gb": round(disk.used / (1024 ** 3), 2),
            "free_gb": round(disk.free / (1024 ** 3), 2),
            "usage_percent": disk.percent
        },

        "process_count": process_count
    }
