
def bankers(available, allocation, maximum, process_names=None):
    process_count = len(allocation)

    if process_count == 0:
        raise ValueError("At least one process is required")

    resource_count = len(available)

    if len(maximum) != process_count:
        raise ValueError("Allocation and maximum must have equal rows")

    if any(len(row) != resource_count for row in allocation + maximum):
        raise ValueError("Resource matrix dimensions do not match")

    if process_names is None:
        process_names = [f"P{i + 1}" for i in range(process_count)]

    if len(process_names) != process_count:
        raise ValueError("Process names count does not match")

    if any(value < 0 for value in available):
        raise ValueError("Resources cannot be negative")

    for i in range(process_count):
        for j in range(resource_count):
            if allocation[i][j] < 0 or maximum[i][j] < 0:
                raise ValueError("Resources cannot be negative")

            if allocation[i][j] > maximum[i][j]:
                raise ValueError("Allocation cannot exceed maximum")

    # Calculate remaining resource requirements
    need = []

    for i in range(process_count):
        row = []

        for j in range(resource_count):
            row.append(maximum[i][j] - allocation[i][j])

        need.append(row)

    work = available.copy()
    finished = [False] * process_count
    safe_sequence = []

    # Find a sequence in which all processes can finish
    while len(safe_sequence) < process_count:
        found = False

        for i in range(process_count):
            if finished[i]:
                continue

            can_finish = all(
                need[i][j] <= work[j]
                for j in range(resource_count)
            )

            if can_finish:
                for j in range(resource_count):
                    work[j] += allocation[i][j]

                finished[i] = True
                safe_sequence.append(process_names[i])
                found = True

        if not found:
            break

    is_safe = all(finished)

    return {
        "algorithm": "Banker's Algorithm",
        "safe": is_safe,
        "safe_sequence": safe_sequence,
        "need": need,
        "available_after_execution": work,
        "unfinished_processes": [
            process_names[i]
            for i in range(process_count)
            if not finished[i]
        ]
    }
