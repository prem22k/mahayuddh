# ---- code ----
def count_circles(names, friendships):
    above = {name: name for name in names}
    def leader(name):
        while above[name] != name:
            name = above[name]
        return name
    circles = len(names)
    for a, b in friendships:
        first, second = leader(a), leader(b)
        if first != second:
            above[second] = first  # one leader follows the other
            circles -= 1
    return circles
# ---- checks ----
names = ["Asha", "Ben", "Chen", "Dev", "Esha", "Farid"]
pairs = [("Asha", "Ben"), ("Chen", "Dev"), ("Ben", "Dev"), ("Esha", "Farid")]
assert count_circles(names, []) == 6
assert count_circles(names, pairs) == 2
assert count_circles(names, pairs + [("Asha", "Chen")]) == 2
assert count_circles(names, pairs + [("Asha", "Chen"), ("Dev", "Farid")]) == 1
