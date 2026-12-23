// ---- code ----
class Solution {
    public int findNumber(int[] numbers, int wanted) {
        int low = 0;
        int high = numbers.length - 1;
        while (low <= high) {
            int mid = (low + high) / 2;      // the middle box
            if (numbers[mid] == wanted) {
                return mid;
            }
            if (numbers[mid] < wanted) low = mid + 1;  // look right
            else high = mid - 1;                       // look left
        }
        return -1;                           // not here
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        int[] a = {3, 8, 12, 19, 23, 31, 42, 55, 67, 70, 84};
        check(s.findNumber(a, 42) == 6, "roll 42");
        for (int i = 0; i < a.length; i++) check(s.findNumber(a, a[i]) == i, "every one");
        check(s.findNumber(a, 50) == -1, "missing");
        check(s.findNumber(a, 1) == -1, "below");
        check(s.findNumber(a, 99) == -1, "above");
        check(s.findNumber(new int[]{}, 5) == -1, "empty");
    }
}
