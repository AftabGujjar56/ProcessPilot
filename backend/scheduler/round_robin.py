
from collections import deque

def round_robin(processes, quantum):
    if quantum <= 0:
        raise ValueError("Quantum must be greater than zero")

    if not processes:
        raise ValueError("At least one process is required")

    pending = sorted(
        [p.copy() for p in processes],
        key=lambda p: p["arrival_time"]
    )

    ready_queue = deque()
    remaining = {p["pid"]: p["burst_time"] for p in pending}
    completion = {}
    first_start = {}
    gantt_chart = []

    current_time = 0
    index = 0

    while index < len(pending) or ready_queue:

        if not ready_queue and index < len(pending):
            current_time = max(
                current_time, pending[index]["arrival_time"]
            )

        while (
            index < len(pending)
            and pending[index]["arrival_time"] <= current_time
        ):
            ready_queue.append(pending[index])
            index += 1

        process = ready_queue.popleft()
        pid = process["pid"]

        if pid not in first_start:
            first_start[pid] = current_time

        execution_time = min(quantum, remaining[pid])

        start = current_time
        current_time += execution_time
        remaining[pid] -= execution_time

        gantt_chart.append({
            "pid": pid,
            "start": start,
            "end": current_time
        })

        # Add newly arrived processes before re-queueing
        # the unfinished process.
        while (
            index < len(pending)
            and pending[index]["arrival_time"] <= current_time
        ):
            ready_queue.append(pending[index])
            index += 1

        if remaining[pid] > 0:
            ready_queue.append(process)
        else:
            completion[pid] = current_time

    results = []

    for process in pending:
        pid = process["pid"]
        arrival = process["arrival_time"]
        burst = process["burst_time"]

        turnaround = completion[pid] - arrival
        waiting = turnaround - burst

        results.append({
            "pid": pid,
            "arrival_time": arrival,
            "burst_time": burst,
            "start_time": first_start[pid],
            "completion_time": completion[pid],
            "waiting_time": waiting,
            "turnaround_time": turnaround,
            "response_time": first_start[pid] - arrival
        })

    return {
        "algorithm": "Round Robin",
        "time_quantum": quantum,
        "results": results,
        "gantt_chart": gantt_chart,
        "average_waiting_time": round(
            sum(p["waiting_time"] for p in results) / len(results), 2
        ),
        "average_turnaround_time": round(
            sum(p["turnaround_time"] for p in results) / len(results), 2
        ),
        "average_response_time": round(
            sum(p["response_time"] for p in results) / len(results), 2
        )
    }
