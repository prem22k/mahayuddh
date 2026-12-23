from collections import deque

tokens = [7, 3, 7, 9, 3]
seen = set()
line = deque()

for token in tokens:
    if token not in seen:
        seen.add(token)
        line.append(token)

while len(line) > 0:
    print(line.popleft())
