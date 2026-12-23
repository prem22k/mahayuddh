# ---- code ----
def count_ways(stairs):
    ways = [1] * (stairs + 1)
    for step in range(2, stairs + 1):
        ways[step] = ways[step - 1] + ways[step - 2]
    return ways[stairs]
# ---- checks ----
assert count_ways(6) == 13
assert count_ways(2) == 2
assert count_ways(1) == 1
assert count_ways(0) == 1
