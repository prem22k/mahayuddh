import java.util.*;
// ---- code ----
class Solution {
    public int[] findPair(int[] prices, int target) {
        int left = 0;                  // the cheapest
        int right = prices.length - 1; // the costliest
        while (left < right) {
            int total = prices[left] + prices[right];
            if (total == target) {
                return new int[]{prices[left], prices[right]};
            }
            if (total < target) left++;   // need more
            else right--;                 // need less
        }
        return new int[0];
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        check(Arrays.equals(s.findPair(new int[]{1, 3, 4, 6, 8, 11}, 10), new int[]{4, 6}), "shop");
        check(Arrays.equals(s.findPair(new int[]{2, 5, 7, 9}, 14), new int[]{5, 9}), "small");
        check(s.findPair(new int[]{2, 5, 7, 9}, 100).length == 0, "none");
        check(s.findPair(new int[]{5}, 10).length == 0, "single");
        check(s.findPair(new int[]{}, 0).length == 0, "empty");
    }
}
