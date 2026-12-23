def wait_days(temps):
    answers = [0] * len(temps)    # 0 means "never"
    waiting = []                  # days with no answer yet
    for today in range(len(temps)):
        while waiting and temps[waiting[-1]] < temps[today]:
            day = waiting.pop()   # today is warmer than it
            answers[day] = today - day
        waiting.append(today)
    return answers
# ---- checks ----
assert wait_days([30, 28, 27, 31, 29, 32]) == [3, 2, 1, 2, 1, 0]
assert wait_days([20, 20, 21]) == [2, 1, 0]
assert wait_days([5, 4, 3]) == [0, 0, 0]
assert wait_days([]) == []
