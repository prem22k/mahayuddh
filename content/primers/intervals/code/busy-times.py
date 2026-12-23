# ---- code ----
def busy_times(bookings):
    bookings.sort()
    blocks = []
    for start, end in bookings:
        if blocks and start <= blocks[-1][1]:
            blocks[-1][1] = max(blocks[-1][1], end)
        else:
            blocks.append([start, end])
    return blocks
# ---- checks ----
assert busy_times([[5, 6], [1, 3], [6, 7], [2, 4]]) == [[1, 4], [5, 7]]
assert busy_times([[1, 10], [2, 3]]) == [[1, 10]]
assert busy_times([]) == []
