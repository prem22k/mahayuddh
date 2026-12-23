def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

answer = two_sum([4, 11, 7, 2], 9)
print(answer[0], answer[1])
