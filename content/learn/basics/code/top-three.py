import heapq

scores = [41, 18, 77, 25, 56]
heap = []

for score in scores:
    heapq.heappush(heap, -score)

for i in range(3):
    print(-heapq.heappop(heap))
