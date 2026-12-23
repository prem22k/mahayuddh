# ---- code ----
def odd_tag(tags):
    left = 0  # all switches off
    for tag in tags:
        left = left ^ tag  # flip the switches where tag has a 1
    return left
# ---- checks ----
assert odd_tag([5, 3, 6, 3, 5]) == 6
assert odd_tag([9]) == 9
assert odd_tag([2, 2, 7]) == 7
assert odd_tag([4, 1, 4, 1]) == 0
