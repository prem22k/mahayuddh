public class Main {
    record Tree(int value, Tree left, Tree right) {}

    static int total(Tree node) {
        if (node == null) {
            return 0;
        }
        return node.value() + total(node.left()) + total(node.right());
    }

    public static void main(String[] args) {
        Tree one = new Tree(1, null, null);
        Tree eight = new Tree(8, null, null);
        Tree three = new Tree(3, one, null);
        Tree top = new Tree(5, three, eight);
        System.out.println(total(top));
    }
}
