
def fcfs(processes):
    # Sort processes by arrival time
    processes = sorted(processes, key=lambda p: p["arrival_time"])

    current_time = 0
    results = []
    gantt_chart = []

    for process in processes:
        pid = process["pid"]
        arrival = process["arrival_time"]
        burst = process["burst_time"]

        # CPU waits if the next process hasn't arrived
        if current_time < arrival:
            current_time = arrival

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

    average_waiting = sum(
        p["waiting_time"] for p in results
    ) / len(results)

    average_turnaround = sum(
        p["turnaround_time"] for p in results
    ) / len(results)

    return {
        "algorithm": "FCFS",
        "results": results,
        "gantt_chart": gantt_chart,
        "average_waiting_time": round(average_waiting, 2),
        "average_turnaround_time": round(average_turnaround, 2)
    }
