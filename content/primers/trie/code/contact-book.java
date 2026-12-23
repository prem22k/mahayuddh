import java.util.*;

// ---- code ----
class Node {
    Map<Character, Node> next = new HashMap<>();  // letter -> the node below it
}

class Solution {
    public void add(Node root, String name) {
        Node node = root;
        for (char letter : name.toCharArray()) {
            node.next.putIfAbsent(letter, new Node());
            node = node.next.get(letter);
        }
    }

    public boolean startsWith(Node root, String typed) {
        Node node = root;
        for (char letter : typed.toCharArray()) {
            if (!node.next.containsKey(letter)) return false;
            node = node.next.get(letter);
        }
        return true;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        Node root = new Node();
        for (String n : new String[]{"ram", "ravi", "rani", "sam"}) s.add(root, n);
        for (String t : new String[]{"", "r", "ra", "rav", "ravi", "sam"}) check(s.startsWith(root, t), "has " + t);
        for (String t : new String[]{"re", "x", "ravis", "am"}) check(!s.startsWith(root, t), "no " + t);
        check(root.next.size() == 2, "shared");
    }
}
