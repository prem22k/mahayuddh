def best_total(sales, k):
    # add up the first k days
    total = 0
    for day in range(k):
        total = total + sales[day]

    best = total

    # slide the window, one day at a time
    for day in range(k, len(sales)):
        total = total + sales[day]      # new day comes in
        total = total - sales[day - k]  # old day goes out
        if total > best:
            best = total

    return best
# ---- checks ----
assert best_total([2, 1, 5, 1, 3, 2], 3) == 9
assert best_total([4, 2, 6, 3], 3) == 12
assert best_total([-5, -2, -9], 1) == -2
assert best_total([7], 1) == 7
