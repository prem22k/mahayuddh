runs = [12, 7, 25, 3, 18]
n = len(runs)
count = 0

for i in range(0, n):
    if runs[i] > 10:
        count = count + 1

print(count)
