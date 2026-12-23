import java.util.*;
// ---- code ----
class Solution {
    public int[] topScores(int[] scores, int k) {
        PriorityQueue<Integer> board = new PriorityQueue<>();
        for (int score : scores) {
            board.add(score);
            if (board.size() > k) board.remove();
        }
        int[] result = new int[board.size()];
        for (int i = result.length - 1; i >= 0; i--) {
            result[i] = board.remove();
        }
        return result;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(Arrays.equals(s.topScores(new int[]{40, 70, 20, 90, 50, 80}, 3), new int[]{90, 80, 70}), "story");
        check(Arrays.equals(s.topScores(new int[]{5, 5, 1}, 2), new int[]{5, 5}), "repeat");
        check(Arrays.equals(s.topScores(new int[]{7}, 3), new int[]{7}), "short");
    }
}
