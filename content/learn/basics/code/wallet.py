class Wallet:
    def __init__(self, start):
        self.money = start

    def add(self, amount):
        self.money = self.money + amount

    def spend(self, amount):
        if amount > self.money:
            return False
        self.money = self.money - amount
        return True

    def balance(self):
        return self.money

mine = Wallet(100)
yours = Wallet(10)
mine.add(50)
mine.spend(30)
if not yours.spend(30):
    print("not enough")
print(mine.balance(), yours.balance())
