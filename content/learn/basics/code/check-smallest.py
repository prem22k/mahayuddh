def smallest(v):
    best = v[0]
    for x in v:
        if x < best:
            best = x
    return best

def check(got, want):
    if got == want:
        return "PASS"
    return "FAIL"

print(check(smallest([3, 9, 2]), 2))
print(check(smallest([7]), 7))
print(check(smallest([-8, -3, -5]), -8))
