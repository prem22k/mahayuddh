import java.util.*;
// ---- code ----
class Solution {
    public int[] buildTotals(int[] runs) {
        int[] totals = new int[runs.length + 1];  // one extra box
        for (int over = 0; over < runs.length; over++) {
            totals[over + 1] = totals[over] + runs[over];
        }
        return totals;
    }

    public int runsBetween(int[] totals, int first, int last) {
        return totals[last + 1] - totals[first];
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        int[] t = s.buildTotals(new int[]{6, 4, 11, 2, 8, 5});
        check(Arrays.equals(t, new int[]{0, 6, 10, 21, 23, 31, 36}), "totals");
        check(s.runsBetween(t, 2, 4) == 21, "middle");
        check(s.runsBetween(t, 1, 5) == 30, "to end");
        check(s.runsBetween(t, 0, 0) == 6, "first");
        check(Arrays.equals(s.buildTotals(new int[]{}), new int[]{0}), "empty");
    }
}
