runs = [12, 7, 25, 3, 18]
n = len(runs)
best = runs[0]

for i in range(1, n):
    if runs[i] > best:
        best = runs[i]

print(best)
