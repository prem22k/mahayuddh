import java.util.*;

// ---- code ----
class Solution {
    public void pizzaMenu(String[] toppings, int start,
                          List<String> plate, List<List<String>> menu) {
        menu.add(new ArrayList<>(plate));  // save a copy
        for (int i = start; i < toppings.length; i++) {
            plate.add(toppings[i]);        // put one on
            pizzaMenu(toppings, i + 1, plate, menu);
            plate.remove(plate.size() - 1);  // take it off
        }
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        List<String> plate = new ArrayList<>();
        List<List<String>> menu = new ArrayList<>();
        new Solution().pizzaMenu(new String[]{"corn", "onion", "paneer"}, 0, plate, menu);
        check(menu.toString().equals("[[], [corn], [corn, onion], [corn, onion, paneer], [corn, paneer], [onion], [onion, paneer], [paneer]]"), "menu");
        check(plate.isEmpty(), "plate");
    }
}
