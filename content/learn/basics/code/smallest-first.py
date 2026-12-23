import heapq

small = []
big = []
times = [30, 12, 45, 20]

for time in times:
    heapq.heappush(small, time)
    heapq.heappush(big, -time)

print(small[0], -big[0])
heapq.heappop(small)
heapq.heappop(big)
print(small[0], -big[0])
