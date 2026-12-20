import psutil


def get_processes():
    processes = []

    for process in psutil.process_iter(
        ["pid", "ppid", "name", "status", "username", "memory_info", "cpu_percent"]
    ):
        try:
            info = process.info
            memory = info["memory_info"]

            processes.append({
                "pid": info["pid"],
                "ppid": info["ppid"],
                "name": info["name"],
                "status": info["status"],
                "username": info["username"],
                "memory_mb": round(memory.rss / (1024 * 1024), 2) if memory else 0,
                "cpu_percent": info["cpu_percent"],
            })

        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue

    return processes
