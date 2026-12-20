
def fifo(reference_string, frame_count):
    if frame_count <= 0:
        raise ValueError("Frame count must be greater than zero")

    frames = []
    next_to_replace = 0
    page_faults = 0
    page_hits = 0
    history = []

    for page in reference_string:

        if page in frames:
            # Page already exists in RAM
            page_hits += 1
            result = "Hit"

        else:
            # Page is not in RAM
            page_faults += 1
            result = "Fault"

            if len(frames) < frame_count:
                frames.append(page)
            else:
                # Replace the oldest loaded page
                frames[next_to_replace] = page
                next_to_replace = (
                    next_to_replace + 1
                ) % frame_count

        history.append({
            "requested_page": page,
            "frames": frames.copy(),
            "result": result
        })

    return {
        "algorithm": "FIFO",
        "reference_string": reference_string,
        "frame_count": frame_count,
        "page_faults": page_faults,
        "page_hits": page_hits,
        "history": history
    }
