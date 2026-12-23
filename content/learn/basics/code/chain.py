class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

a = Node(10)
b = Node(20)
c = Node(30)
a.next = b
b.next = c

at = a
while at is not None:
    print(at.value)
    at = at.next
