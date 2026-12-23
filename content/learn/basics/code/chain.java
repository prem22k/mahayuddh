public class Main {
    static class Node {
        int value;
        Node next;
        Node(int value) { this.value = value; }
    }

    public static void main(String[] args) {
        Node a = new Node(10);
        Node b = new Node(20);
        Node c = new Node(30);
        a.next = b;
        b.next = c;

        Node at = a;
        while (at != null) {
            System.out.println(at.value);
            at = at.next;
        }
    }
}
