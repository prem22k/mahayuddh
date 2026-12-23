class NumArray:
    def __init__(self, nums):
        self.up_to = [0]
        for n in nums:
            self.up_to.append(self.up_to[-1] + n)

    def sumRange(self, left, right):
        return self.up_to[right + 1] - self.up_to[left]

a = NumArray([3, 1, 4, 1, 5])
print(a.sumRange(0, 2))
print(a.sumRange(1, 4))
