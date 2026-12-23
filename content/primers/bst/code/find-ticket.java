// ---- code ----
class Node {
    int value;    // the ticket number
    Node left;    // smaller numbers
    Node right;   // bigger numbers
    Node(int value, Node left, Node right) {
        this.value = value; this.left = left; this.right = right;
    }
}

class Solution {
    public boolean hasTicket(Node node, int number) {
        while (node != null) {
            if (number == node.value) {
                return true;
            }
            if (number < node.value) {
                node = node.left;
            } else {
                node = node.right;
            }
        }
        return false;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    static Node make(int v, Node l, Node r) { return new Node(v, l, r); }
    static Node leaf(int v) { return new Node(v, null, null); }

    public static void main(String[] args) {
        Solution s = new Solution();
        Node root = make(50, make(30, leaf(20), leaf(40)), make(70, leaf(60), leaf(80)));
        for (int n : new int[]{50, 30, 70, 20, 40, 60, 80}) check(s.hasTicket(root, n), "found " + n);
        for (int n : new int[]{45, 10, 90, 65}) check(!s.hasTicket(root, n), "missing " + n);
        check(!s.hasTicket(null, 1), "empty");
    }
}
