
def lru(reference_string, frame_count):
    if frame_count <= 0:
        raise ValueError("Frame count must be greater than zero")

    frames = []
    last_used = {}

    page_faults = 0
    page_hits = 0
    history = []

    for current_time, page in enumerate(reference_string):

        if page in frames:
            # Page is already in RAM
            page_hits += 1
            result = "Hit"

        else:
            # Page is not in RAM
            page_faults += 1
            result = "Fault"

            if len(frames) < frame_count:
                frames.append(page)

            else:
                # Find the least recently used page
                oldest_page = min(
                    frames,
                    key=lambda p: last_used[p]
                )

                # Replace it
                index = frames.index(oldest_page)
                frames[index] = page

        # Update the most recent access time
        last_used[page] = current_time

        history.append({
            "requested_page": page,
            "frames": frames.copy(),
            "result": result
        })

    return {
        "algorithm": "LRU",
        "reference_string": reference_string,
        "frame_count": frame_count,
        "page_faults": page_faults,
        "page_hits": page_hits,
        "history": history
    }

