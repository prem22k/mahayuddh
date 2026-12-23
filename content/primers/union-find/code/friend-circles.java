import java.util.*;

// ---- code ----
class Solution {
    String leader(Map<String, String> above, String name) {
        while (!above.get(name).equals(name)) name = above.get(name);
        return name;
    }

    public int countCircles(List<String> names, String[][] friendships) {
        Map<String, String> above = new HashMap<>();
        for (String name : names) above.put(name, name);
        int circles = names.size();
        for (String[] pair : friendships) {
            String first = leader(above, pair[0]), second = leader(above, pair[1]);
            if (!first.equals(second)) {
                above.put(second, first);  // one leader follows the other
                circles--;
            }
        }
        return circles;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        List<String> names = List.of("Asha", "Ben", "Chen", "Dev", "Esha", "Farid");
        check(s.countCircles(names, new String[0][]) == 6, "alone");
        check(s.countCircles(names, new String[][] {{"Asha", "Ben"}, {"Chen", "Dev"}, {"Ben", "Dev"}, {"Esha", "Farid"}}) == 2, "two");
        check(s.countCircles(names, new String[][] {{"Asha", "Ben"}, {"Chen", "Dev"}, {"Ben", "Dev"}, {"Esha", "Farid"}, {"Asha", "Chen"}, {"Dev", "Farid"}}) == 1, "one");
    }
}
