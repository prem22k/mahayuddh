import java.util.*;
// ---- code ----
class Solution {
    public int[] waitDays(int[] temps) {
        int[] answers = new int[temps.length];     // 0 means "never"
        List<Integer> waiting = new ArrayList<>(); // days with no answer yet
        for (int today = 0; today < temps.length; today++) {
            while (!waiting.isEmpty()
                    && temps[waiting.get(waiting.size() - 1)] < temps[today]) {
                int day = waiting.remove(waiting.size() - 1);
                answers[day] = today - day;
            }
            waiting.add(today);
        }
        return answers;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    public static void main(String[] args) {
        Solution s = new Solution();
        check(Arrays.equals(s.waitDays(new int[]{30, 28, 27, 31, 29, 32}), new int[]{3, 2, 1, 2, 1, 0}), "week");
        check(Arrays.equals(s.waitDays(new int[]{20, 20, 21}), new int[]{2, 1, 0}), "ties");
        check(Arrays.equals(s.waitDays(new int[]{5, 4, 3}), new int[]{0, 0, 0}), "falling");
        check(s.waitDays(new int[]{}).length == 0, "empty");
    }
}
