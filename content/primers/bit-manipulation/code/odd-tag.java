// ---- code ----
class Solution {
    public int oddTag(int[] tags) {
        int left = 0;  // all switches off
        for (int tag : tags) {
            left = left ^ tag;  // flip the switches where tag has a 1
        }
        return left;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.oddTag(new int[] {5, 3, 6, 3, 5}) == 6, "story");
        check(s.oddTag(new int[] {9}) == 9, "one");
        check(s.oddTag(new int[] {2, 2, 7}) == 7, "pair first");
        check(s.oddTag(new int[] {4, 1, 4, 1}) == 0, "all paired");
    }
}
