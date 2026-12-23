def bigger(a, b):
    if a > b:
        return a
    return b

def biggest(a, b, c):
    return bigger(bigger(a, b), c)

print(biggest(12, 45, 30))
