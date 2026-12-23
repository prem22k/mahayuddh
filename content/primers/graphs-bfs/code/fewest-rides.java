import java.util.*;

// ---- code ----
class Solution {
    public int fewestRides(Map<String, List<String>> roads,
                           String start, String goal) {
        Map<String, Integer> rides = new HashMap<>();
        rides.put(start, 0);
        List<String> waiting = new ArrayList<>(List.of(start));
        for (int i = 0; i < waiting.size(); i++) {
            String stop = waiting.get(i);
            for (String other : roads.get(stop)) {
                if (!rides.containsKey(other)) {
                    rides.put(other, rides.get(stop) + 1);
                    waiting.add(other);
                }
            }
        }
        return rides.getOrDefault(goal, -1);
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Map<String, List<String>> roads = Map.of(
            "Home", List.of("Park", "Mall"), "Park", List.of("Home", "School"),
            "Mall", List.of("Home", "School", "Bank"), "School", List.of("Park", "Mall", "Zoo"),
            "Bank", List.of("Mall", "Lake"), "Lake", List.of("Bank", "Zoo"),
            "Zoo", List.of("School", "Lake"), "Island", List.of());
        Solution s = new Solution();
        check(s.fewestRides(roads, "Home", "Zoo") == 3, "zoo");
        check(s.fewestRides(roads, "Home", "Home") == 0, "start");
        check(s.fewestRides(roads, "Home", "Lake") == 3, "lake");
        check(s.fewestRides(roads, "Home", "Island") == -1, "unreachable");
    }
}
