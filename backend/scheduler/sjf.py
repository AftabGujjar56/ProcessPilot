
def sjf(processes):
    pending = [p.copy() for p in processes]
    current_time = 0
    results = []
    gantt_chart = []

    while pending:
        # Find processes that have arrived
        available = [
            p for p in pending
            if p["arrival_time"] <= current_time
        ]

        # If none have arrived, move time forward
        if not available:
            current_time = min(
                p["arrival_time"] for p in pending
            )
            continue

        # Select the available process with shortest burst
        selected = min(
            available,
            key=lambda p: p["burst_time"]
        )

        pending.remove(selected)

        pid = selected["pid"]
        arrival = selected["arrival_time"]
        burst = selected["burst_time"]

        start_time = current_time
        completion_time = start_time + burst

        waiting_time = start_time - arrival
        turnaround_time = completion_time - arrival

        results.append({
            "pid": pid,
            "arrival_time": arrival,
            "burst_time": burst,
            "start_time": start_time,
            "completion_time": completion_time,
            "waiting_time": waiting_time,
            "turnaround_time": turnaround_time
        })

        gantt_chart.append({
            "pid": pid,
            "start": start_time,
            "end": completion_time
        })

        current_time = completion_time

    return {
        "algorithm": "SJF",
        "results": results,
        "gantt_chart": gantt_chart,
        "average_waiting_time": round(
            sum(p["waiting_time"] for p in results) / len(results), 2
        ),
        "average_turnaround_time": round(
            sum(p["turnaround_time"] for p in results) / len(results), 2
        )
    }
