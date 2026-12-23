def largest(v):
    best = v[0]
    for x in v:
        if x > best:
            best = x
    return best

def check(got, want):
    if got == want:
        return "PASS"
    return "FAIL"

print(check(largest([3, 9, 2]), 9))
print(check(largest([7]), 7))
print(check(largest([-8, -3, -5]), -3))
