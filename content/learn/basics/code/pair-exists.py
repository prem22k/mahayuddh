def has_pair(nums, target):
    seen = set()
    for x in nums:
        if target - x in seen:
            return True
        seen.add(x)
    return False

def report(found):
    if found:
        print("yes")
    else:
        print("no")

report(has_pair([8, 5, 1, 9], 10))
report(has_pair([5], 10))
