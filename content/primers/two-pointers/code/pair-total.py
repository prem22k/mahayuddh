def find_pair(prices, target):
    left = 0                  # the cheapest
    right = len(prices) - 1   # the costliest
    while left < right:
        total = prices[left] + prices[right]
        if total == target:
            return [prices[left], prices[right]]
        if total < target:
            left = left + 1      # need more
        else:
            right = right - 1    # need less
    return []
# ---- checks ----
assert find_pair([1, 3, 4, 6, 8, 11], 10) == [4, 6]
assert find_pair([2, 5, 7, 9], 14) == [5, 9]
assert find_pair([2, 5, 7, 9], 100) == []
assert find_pair([5], 10) == []
assert find_pair([], 0) == []
