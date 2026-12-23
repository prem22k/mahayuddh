class Counter:
    def __init__(self):
        self.total = 0
        self.past = []

    def press(self, amount):
        self.total += amount
        self.past.append(amount)

    def undo(self):
        self.total -= self.past.pop()

    def value(self):
        return self.total

c = Counter()
c.press(5)
c.press(3)
c.press(10)
print(c.value())
c.undo()
c.undo()
print(c.value())
