votes = ["tea", "coffee", "tea", "lassi", "tea", "coffee"]
count = {}

for drink in votes:
    count[drink] = count.get(drink, 0) + 1

print("tea", count["tea"])
print("coffee", count["coffee"])
print("lassi", count["lassi"])
