def oneLoop(n):
    steps = 0
    for i in range(0, n):
        steps = steps + 1
    return steps

def twoLoops(n):
    steps = 0
    for i in range(0, n):
        for j in range(0, n):
            steps = steps + 1
    return steps

sizes = [10, 100, 1000]
for k in range(0, 3):
    n = sizes[k]
    print(n, oneLoop(n), twoLoops(n))
