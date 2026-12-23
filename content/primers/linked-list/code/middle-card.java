// ---- code ----
class Node {
    int value;  // the number on the card
    Node next;  // the card that comes after
    Node(int value, Node next) { this.value = value; this.next = next; }
}

class Solution {
    public int middleValue(Node head) {
        Node slow = head;
        Node fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;       // one card
            fast = fast.next.next;  // two cards
        }
        return slow.value;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    static Node build(int... values) {
        Node head = null;
        for (int i = values.length - 1; i >= 0; i--) head = new Node(values[i], head);
        return head;
    }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.middleValue(build(4, 9, 2, 7, 5, 8, 3)) == 7, "seven cards");
        check(s.middleValue(build(1, 2, 3, 4, 5, 6)) == 4, "second middle");
        check(s.middleValue(build(1, 2)) == 2, "two");
        check(s.middleValue(build(9)) == 9, "one");
    }
}
