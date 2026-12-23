# ---- code ----
def count_routes(rows, cols):
    table = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            table[r][c] = table[r - 1][c] + table[r][c - 1]
    return table[rows - 1][cols - 1]
# ---- checks ----
assert count_routes(3, 4) == 10
assert count_routes(1, 5) == 1
assert count_routes(10, 10) == 48620
