price = {"tea": 20, "bun": 15}
order = ["tea", "bun", "tea"]
total = 0

for item in order:
    total = total + price[item]

print(total)
