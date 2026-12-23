v = [5, 2, 8, 2, 9]

print(max(v))
print(min(v))
print(sum(v))
print(v.count(2))
print(v.index(8))

v.reverse()
v[0], v[4] = v[4], v[0]
for x in v:
    print(x, end=" ")
print()
