import java.util.*;
// ---- code ----
class Solution {
    public boolean hasRepeat(int[] tickets) {
        Set<Integer> seen = new HashSet<>();  // an empty bag
        for (int ticket : tickets) {
            if (seen.contains(ticket)) {      // met it before?
                return true;
            }
            seen.add(ticket);                 // remember it
        }
        return false;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.hasRepeat(new int[]{31, 58, 12, 77, 58, 40}), "gate");
        check(!s.hasRepeat(new int[]{31, 58, 12}), "no repeat");
        check(!s.hasRepeat(new int[]{}), "empty");
        check(!s.hasRepeat(new int[]{7}), "single");
        check(s.hasRepeat(new int[]{-1, -1}), "negative");
    }
}
