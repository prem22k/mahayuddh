def ends(a, b, c):
    small = a
    big = a
    if b < small: small = b
    if c < small: small = c
    if b > big: big = b
    if c > big: big = c
    return (small, big)

small, big = ends(30, 12, 45)
print(small, big)
