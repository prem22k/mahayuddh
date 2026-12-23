import java.util.*;

// ---- code ----
class Solution {
    public int quickestTrip(Map<String, Map<String, Integer>> roads,
                            String start, String goal) {
        int never = 1000000;  // stands for "no way found yet"
        Map<String, Integer> best = new HashMap<>();
        for (String place : roads.keySet()) best.put(place, never);
        best.put(start, 0);
        List<String> waiting = new ArrayList<>(roads.keySet());
        while (!waiting.isEmpty()) {
            String place = waiting.get(0);  // smallest time so far
            for (String other : waiting)
                if (best.get(other) < best.get(place)) place = other;
            waiting.remove(place);
            for (var road : roads.get(place).entrySet()) {
                int time = best.get(place) + road.getValue();
                if (time < best.get(road.getKey())) best.put(road.getKey(), time);
            }
        }
        return best.get(goal) < never ? best.get(goal) : -1;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Map<String, Map<String, Integer>> roads = Map.of(
            "Home", Map.of("Park", 2, "Shop", 7, "School", 15),
            "Park", Map.of("Home", 2, "Shop", 3, "Lake", 8),
            "Shop", Map.of("Home", 7, "Park", 3, "School", 4),
            "Lake", Map.of("Park", 8, "School", 1),
            "School", Map.of("Home", 15, "Shop", 4, "Lake", 1),
            "Island", Map.of());
        Solution s = new Solution();
        check(s.quickestTrip(roads, "Home", "School") == 9, "school");
        check(s.quickestTrip(roads, "Home", "Lake") == 10, "lake");
        check(s.quickestTrip(roads, "Home", "Home") == 0, "start");
        check(s.quickestTrip(roads, "Home", "Island") == -1, "unreachable");
    }
}
