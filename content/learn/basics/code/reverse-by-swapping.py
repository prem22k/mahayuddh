v = [1, 2, 3, 4, 5]
left = 0
right = 4

while left < right:
    v[left], v[right] = v[right], v[left]
    left = left + 1
    right = right - 1

for x in v:
    print(x, end=" ")
print()
