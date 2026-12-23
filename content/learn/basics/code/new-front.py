class Node:
    def __init__(self, value, next):
        self.value = value
        self.next = next

c = Node(30, None)
b = Node(20, c)
a = Node(10, b)
front = Node(5, a)

count = 0
at = front
while at is not None:
    count = count + 1
    at = at.next
print(front.value, count)
