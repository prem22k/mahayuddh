def two_sum(nums, target):
    seen = {}
    for i in range(len(nums)):
        need = target - nums[i]
        if need in seen:
            return [seen[need], i]
        seen[nums[i]] = i
    return []

a = two_sum([4, 11, 7, 2], 9)
print(a[0], a[1])
b = two_sum([3, 3], 6)
print(b[0], b[1])
