def rule(card):
    width, height = card
    return (width, -height)

cards = [(6, 4), (5, 4), (6, 7), (2, 3)]

cards.sort(key=rule)
for width, height in cards:
    print(width, height)
