# ---- code ----
class Person:
    def __init__(self, name, left=None, right=None):
        self.name = name
        self.left = left    # one child, or None
        self.right = right  # other child, or None

def generations(person):
    if person is None:
        return 0
    left = generations(person.left)
    right = generations(person.right)
    return 1 + max(left, right)
# ---- checks ----
dev = Person("Dev", Person("Esha"))
anil = Person("Anil", Person("Cyra"), dev)
bina = Person("Bina", None, Person("Femi"))
assert generations(Person("Lata", anil, bina)) == 4
assert generations(bina) == 2
assert generations(Person("Bina", None, Person("Femi", Person("Gita")))) == 3
assert generations(Person("Esha")) == 1
assert generations(None) == 0
