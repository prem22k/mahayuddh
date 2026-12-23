# ---- code ----
def pizza_menu(toppings, start, plate, menu):
    menu.append(list(plate))  # write down a copy
    for i in range(start, len(toppings)):
        plate.append(toppings[i])  # put one on
        pizza_menu(toppings, i + 1, plate, menu)
        plate.pop()                # take it off again
# ---- checks ----
menu = []
pizza_menu(["corn", "onion", "paneer"], 0, [], menu)
assert menu == [[], ["corn"], ["corn", "onion"], ["corn", "onion", "paneer"], ["corn", "paneer"], ["onion"], ["onion", "paneer"], ["paneer"]]
empty = []
pizza_menu([], 0, [], empty)
assert empty == [[]]
