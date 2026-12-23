# ---- code ----
def dress_order(clothes, rules):
    waits = {item: 0 for item in clothes}
    for before, after in rules:
        waits[after] += 1
    order = [item for item in clothes if waits[item] == 0]
    for item in order:  # the list grows while we walk it
        for before, after in rules:
            if before == item:
                waits[after] -= 1
                if waits[after] == 0:
                    order.append(after)
    return order if len(order) == len(clothes) else []
# ---- checks ----
clothes = ["Shirt", "Tie", "Pants", "Belt", "Socks", "Shoes", "Coat"]
rules = [("Shirt", "Tie"), ("Shirt", "Belt"), ("Pants", "Belt"), ("Pants", "Shoes"),
         ("Socks", "Shoes"), ("Tie", "Coat"), ("Belt", "Coat")]
assert dress_order(clothes, rules) == ["Shirt", "Pants", "Socks", "Tie", "Belt", "Shoes", "Coat"]
assert dress_order(["Coat", "Tie"], [("Coat", "Tie"), ("Tie", "Coat")]) == []
assert dress_order(["Hat"], []) == ["Hat"]
