// ---- code ----
class Solution {
    public int bestTotal(int[] sales, int k) {
        // add up the first k days
        int total = 0;
        for (int day = 0; day < k; day++) {
            total = total + sales[day];
        }

        int best = total;

        // slide the window, one day at a time
        for (int day = k; day < sales.length; day++) {
            total = total + sales[day];      // new day comes in
            total = total - sales[day - k];  // old day goes out
            if (total > best) {
                best = total;
            }
        }

        return best;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.bestTotal(new int[]{2, 1, 5, 1, 3, 2}, 3) == 9, "juice shop");
        check(s.bestTotal(new int[]{4, 2, 6, 3}, 3) == 12, "first window wins");
        check(s.bestTotal(new int[]{-5, -2, -9}, 1) == -2, "negatives");
        check(s.bestTotal(new int[]{7}, 1) == 7, "single");
    }
}
