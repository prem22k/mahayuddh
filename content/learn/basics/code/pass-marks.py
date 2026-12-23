marks = [62, 28, 90, 31, 45]
passed = []

for i in range(5):
    if marks[i] >= 35:
        passed.append(marks[i])

print(len(passed))
for mark in passed:
    print(mark)
