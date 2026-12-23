import heapq

line = []
for name, urgency in [("Ravi", 2), ("Meena", 5), ("Asha", 2)]:
    heapq.heappush(line, (-urgency, name))

while line:
    urgency, name = heapq.heappop(line)
    print(name)
