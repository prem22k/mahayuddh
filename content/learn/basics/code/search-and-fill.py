import bisect

v = [5, 2, 8, 2, 9]
v = sorted(set(v))

for x in v:
    print(x, end=" ")
print()
print(bisect.bisect_left(v, 8))

tally = [0] * 4
print(len(tally), tally[3])
