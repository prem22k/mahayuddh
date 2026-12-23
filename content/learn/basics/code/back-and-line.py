from collections import deque

pages = []
pages.append("home")
pages.append("shop")
pages.append("shoe")
pages.pop()
print(pages[-1])

line = deque()
line.append("Asha")
line.append("Ravi")
line.append("Meena")
line.popleft()
print(line[0])
