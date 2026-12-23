# ---- code ----
class Node:
    def __init__(self):
        self.next = {}  # letter -> the node below it

def add(root, name):
    node = root
    for letter in name:
        if letter not in node.next:
            node.next[letter] = Node()
        node = node.next[letter]

def starts_with(root, typed):
    node = root
    for letter in typed:
        if letter not in node.next:
            return False
        node = node.next[letter]
    return True
# ---- checks ----
root = Node()
for n in ["ram", "ravi", "rani", "sam"]:
    add(root, n)
for t in ["", "r", "ra", "rav", "ravi", "sam"]:
    assert starts_with(root, t)
for t in ["re", "x", "ravis", "am"]:
    assert not starts_with(root, t)
assert sorted(root.next) == ["r", "s"]
