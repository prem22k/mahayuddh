def build_totals(runs):
    totals = [0] * (len(runs) + 1)   # all zeros, one extra box
    for over in range(len(runs)):
        totals[over + 1] = totals[over] + runs[over]
    return totals

def runs_between(totals, first, last):
    return totals[last + 1] - totals[first]
# ---- checks ----
t = build_totals([6, 4, 11, 2, 8, 5])
assert t == [0, 6, 10, 21, 23, 31, 36]
assert runs_between(t, 2, 4) == 21
assert runs_between(t, 1, 5) == 30
assert runs_between(t, 0, 0) == 6
assert build_totals([]) == [0]
