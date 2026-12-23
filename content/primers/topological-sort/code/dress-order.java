import java.util.*;

// ---- code ----
class Solution {
    public List<String> dressOrder(List<String> clothes, String[][] rules) {
        Map<String, Integer> waits = new HashMap<>();
        for (String item : clothes) waits.put(item, 0);
        for (String[] rule : rules) waits.merge(rule[1], 1, Integer::sum);
        List<String> order = new ArrayList<>();
        for (String item : clothes)
            if (waits.get(item) == 0) order.add(item);
        for (int i = 0; i < order.size(); i++) {
            for (String[] rule : rules) {
                if (rule[0].equals(order.get(i))) {
                    waits.merge(rule[1], -1, Integer::sum);
                    if (waits.get(rule[1]) == 0) order.add(rule[1]);
                }
            }
        }
        return order.size() == clothes.size() ? order : List.of();
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        List<String> clothes = List.of("Shirt", "Tie", "Pants", "Belt", "Socks", "Shoes", "Coat");
        String[][] rules = {{"Shirt", "Tie"}, {"Shirt", "Belt"}, {"Pants", "Belt"}, {"Pants", "Shoes"},
                            {"Socks", "Shoes"}, {"Tie", "Coat"}, {"Belt", "Coat"}};
        check(s.dressOrder(clothes, rules).equals(List.of("Shirt", "Pants", "Socks", "Tie", "Belt", "Shoes", "Coat")), "clothes");
        check(s.dressOrder(List.of("Coat", "Tie"), new String[][] {{"Coat", "Tie"}, {"Tie", "Coat"}}).isEmpty(), "cycle");
        check(s.dressOrder(List.of("Hat"), new String[0][]).equals(List.of("Hat")), "one");
    }
}
