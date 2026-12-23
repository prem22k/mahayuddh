def digit_total(n):
    if n == 0:
        return 0
    return n % 10 + digit_total(n // 10)

print(digit_total(4729))
