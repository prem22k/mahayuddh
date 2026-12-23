// ---- code ----
class Solution {
    public String typedText(String keys) {
        StringBuilder stack = new StringBuilder();
        for (char key : keys.toCharArray()) {
            if (key != '#') {
                stack.append(key);                    // put it on top
            } else if (stack.length() > 0) {
                stack.deleteCharAt(stack.length() - 1); // take the top off
            }
        }
        return stack.toString();
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.typedText("cax#t#r").equals("car"), "car");
        check(s.typedText("##a").equals("a"), "empty undo");
        check(s.typedText("ab##").equals(""), "all undone");
        check(s.typedText("").equals(""), "empty");
    }
}
