votes = ["coffee", "tea", "lassi", "tea", "coffee", "tea"]
count = {}
winner = ""

for drink in votes:
    count[drink] = count.get(drink, 0) + 1
    if count[drink] > count.get(winner, 0):
        winner = drink

print(winner, count[winner])
