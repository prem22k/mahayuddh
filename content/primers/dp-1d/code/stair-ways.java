import java.util.*;
// ---- code ----
class Solution {
    public int countWays(int stairs) {
        int[] ways = new int[stairs + 1];
        Arrays.fill(ways, 1);
        for (int step = 2; step <= stairs; step++) {
            ways[step] = ways[step - 1] + ways[step - 2];
        }
        return ways[stairs];
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.countWays(6) == 13, "story");
        check(s.countWays(2) == 2, "two");
        check(s.countWays(1) == 1, "one");
        check(s.countWays(0) == 1, "zero");
    }
}
