seats = [[1, 0, 0, 1], [0, 0, 1, 0], [1, 1, 0, 0]]

for r in range(0, 3):
    line = ""
    for c in range(0, 4):
        if seats[r][c] == 1:
            line = line + "X"
        else:
            line = line + "."
    print(line)
