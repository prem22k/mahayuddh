# ---- code ----
class Node:
    def __init__(self, value, next=None):
        self.value = value  # the number on the card
        self.next = next    # the card that comes after

def middle_value(head):
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next       # one card
        fast = fast.next.next  # two cards
    return slow.value
# ---- checks ----
def build(values):
    head = None
    for v in reversed(values):
        head = Node(v, head)
    return head

assert middle_value(build([4, 9, 2, 7, 5, 8, 3])) == 7
assert middle_value(build([1, 2, 3, 4, 5, 6])) == 4
assert middle_value(build([1, 2])) == 2
assert middle_value(build([9])) == 9
