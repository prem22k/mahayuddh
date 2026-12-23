def sumUpTo(n):
    total = 0
    for i in range(1, n + 1):
        total = total + i
    return total

print(sumUpTo(5))
print(sumUpTo(10))
