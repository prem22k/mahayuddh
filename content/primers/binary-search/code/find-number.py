def find_number(numbers, wanted):
    low = 0
    high = len(numbers) - 1
    while low <= high:
        mid = (low + high) // 2      # the middle box
        if numbers[mid] == wanted:
            return mid
        if numbers[mid] < wanted:
            low = mid + 1            # look right
        else:
            high = mid - 1           # look left
    return -1                        # not here
# ---- checks ----
a = [3, 8, 12, 19, 23, 31, 42, 55, 67, 70, 84]
assert find_number(a, 42) == 6
assert all(find_number(a, x) == i for i, x in enumerate(a))
assert find_number(a, 50) == -1
assert find_number(a, 1) == -1
assert find_number(a, 99) == -1
assert find_number([], 5) == -1
