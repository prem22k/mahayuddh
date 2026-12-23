tokens = [4, 9, 2, 9, 4]
seen = set()

for token in tokens:
    if token in seen:
        print(token)
        break
    seen.add(token)
