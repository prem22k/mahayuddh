# ---- code ----
class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value  # the ticket number
        self.left = left    # smaller numbers
        self.right = right  # bigger numbers

def has_ticket(node, number):
    while node is not None:
        if number == node.value:
            return True
        if number < node.value:
            node = node.left
        else:
            node = node.right
    return False
# ---- checks ----
root = Node(50, Node(30, Node(20), Node(40)), Node(70, Node(60), Node(80)))
for n in (50, 30, 70, 20, 40, 60, 80):
    assert has_ticket(root, n)
for n in (45, 10, 90, 65):
    assert not has_ticket(root, n)
assert not has_ticket(None, 1)
