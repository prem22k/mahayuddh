public class Main {
    record Node(int value, Node next) {}

    public static void main(String[] args) {
        Node c = new Node(30, null);
        Node b = new Node(20, c);
        Node a = new Node(10, b);
        Node front = new Node(5, a);

        int count = 0;
        for (Node at = front; at != null; at = at.next()) {
            count++;
        }
        System.out.println(front.value() + " " + count);
    }
}
