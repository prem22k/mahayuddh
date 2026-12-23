import java.util.*;
// ---- code ----
class Solution {
    public int[][] busyTimes(int[][] bookings) {
        Arrays.sort(bookings, Comparator.comparingInt(b -> b[0]));
        List<int[]> blocks = new ArrayList<>();
        for (int[] booking : bookings) {
            int start = booking[0], end = booking[1];
            int[] last = blocks.isEmpty() ? null : blocks.get(blocks.size() - 1);
            if (last != null && start <= last[1]) {
                last[1] = Math.max(last[1], end);
            } else {
                blocks.add(new int[]{start, end});
            }
        }
        return blocks.toArray(new int[0][]);
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(Arrays.deepEquals(s.busyTimes(new int[][]{{5, 6}, {1, 3}, {6, 7}, {2, 4}}),
            new int[][]{{1, 4}, {5, 7}}), "story");
        check(Arrays.deepEquals(s.busyTimes(new int[][]{{1, 10}, {2, 3}}),
            new int[][]{{1, 10}}), "inside");
        check(s.busyTimes(new int[][]{}).length == 0, "empty");
    }
}
