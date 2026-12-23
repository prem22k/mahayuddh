seats = [[1, 0, 0, 1], [0, 0, 1, 0], [1, 1, 0, 0]]
empty = 0

for r in range(0, 3):
    for c in range(0, 4):
        if seats[r][c] == 0:
            empty = empty + 1

print(empty)
