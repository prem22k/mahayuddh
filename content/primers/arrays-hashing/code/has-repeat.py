def has_repeat(tickets):
    seen = set()              # an empty bag
    for ticket in tickets:
        if ticket in seen:    # met it before?
            return True
        seen.add(ticket)      # remember it
    return False
# ---- checks ----
assert has_repeat([31, 58, 12, 77, 58, 40])
assert not has_repeat([31, 58, 12])
assert not has_repeat([])
assert not has_repeat([7])
assert has_repeat([-1, -1])
