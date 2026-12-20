
import psutil


def get_process_tree():
    processes = {}

    # Collect currently running processes
    for process in psutil.process_iter(
        ['pid', 'ppid', 'name', 'status']
    ):
        try:
            info = process.info

            processes[info['pid']] = {
                "pid": info['pid'],
                "ppid": info['ppid'],
                "name": info['name'],
                "status": info['status'],
                "children": []
            }

        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue

    roots = []

    # Connect each process to its parent
    for pid, process in processes.items():
        parent_pid = process["ppid"]

        if parent_pid in processes:
            processes[parent_pid]["children"].append(process)
        else:
            roots.append(process)

    return roots
