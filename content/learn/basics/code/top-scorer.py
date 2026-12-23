team = [("Asha", 34), ("Ravi", 71), ("Meena", 58)]
best = team[0]

for player in team:
    if player[1] > best[1]:
        best = player

print(best[0], best[1])
