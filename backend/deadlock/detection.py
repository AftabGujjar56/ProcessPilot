
def detect_deadlock(available, allocation, request, process_names=None):

    process_count = len(allocation)
    resource_count = len(available)

    if process_count == 0:
        raise ValueError("At least one process is required")

    if len(request) != process_count:
        raise ValueError("Request and allocation rows must match")

    if any(len(row) != resource_count for row in allocation):
        raise ValueError("Invalid allocation matrix dimensions")

    if any(len(row) != resource_count for row in request):
        raise ValueError("Invalid request matrix dimensions")

    if any(value < 0 for value in available):
        raise ValueError("Resources cannot be negative")

    if any(value < 0 for row in allocation for value in row):
        raise ValueError("Allocation cannot be negative")

    if any(value < 0 for row in request for value in row):
        raise ValueError("Request cannot be negative")

    if process_names is None:
        process_names = [
            f"P{i + 1}" for i in range(process_count)
        ]

    if len(process_names) != process_count:
        raise ValueError("Process names count must match processes")

    work = available.copy()

    # A process with no allocated resources
    # can be considered finishable initially.
    finish = [
        all(value == 0 for value in row)
        for row in allocation
    ]

    completed_order = []

    while True:

        selected = None

        for i in range(process_count):

            if finish[i]:
                continue

            can_finish = all(
                request[i][j] <= work[j]
                for j in range(resource_count)
            )

            if can_finish:
                selected = i
                break

        if selected is None:
            break

        # Pretend this process finishes and
        # releases its allocated resources.
        for j in range(resource_count):
            work[j] += allocation[selected][j]

        finish[selected] = True
        completed_order.append(process_names[selected])

    deadlocked_processes = [
        process_names[i]
        for i in range(process_count)
        if not finish[i]
    ]

    return {
        "algorithm": "Deadlock Detection",
        "deadlock_detected": len(deadlocked_processes) > 0,
        "completed_order": completed_order,
        "deadlocked_processes": deadlocked_processes,
        "final_available": work
    }

