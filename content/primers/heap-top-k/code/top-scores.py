import heapq
# ---- code ----
def top_scores(scores, k):
    board = []
    for score in scores:
        heapq.heappush(board, score)
        if len(board) > k:
            heapq.heappop(board)
    return sorted(board, reverse=True)
# ---- checks ----
assert top_scores([40, 70, 20, 90, 50, 80], 3) == [90, 80, 70]
assert top_scores([5, 5, 1], 2) == [5, 5]
assert top_scores([7], 3) == [7]
