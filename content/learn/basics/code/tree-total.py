class Tree:
    def __init__(self, value, left, right):
        self.value = value
        self.left = left
        self.right = right

def total(node):
    if node is None:
        return 0
    return node.value + total(node.left) + total(node.right)

one = Tree(1, None, None)
eight = Tree(8, None, None)
three = Tree(3, one, None)
top = Tree(5, three, eight)
print(total(top))
