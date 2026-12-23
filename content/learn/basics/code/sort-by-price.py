def price_of(item):
    return item[1]

menu = [("tea", 20), ("samosa", 12), ("juice", 40)]
menu.append(("bun", 15))

menu.sort(key=price_of)
for name, price in menu:
    print(name, price)
