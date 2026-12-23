import bisect

scores = sorted([41, 18, 77, 56])
bisect.insort(scores, 9)
scores.remove(77)

print(scores[0])
print(scores[-1])
