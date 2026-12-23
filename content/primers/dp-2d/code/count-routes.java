import java.util.*;
// ---- code ----
class Solution {
    public int countRoutes(int rows, int cols) {
        int[][] table = new int[rows][cols];
        for (int[] row : table) Arrays.fill(row, 1);
        for (int r = 1; r < rows; r++) {
            for (int c = 1; c < cols; c++) {
                table[r][c] = table[r - 1][c] + table[r][c - 1];
            }
        }
        return table[rows - 1][cols - 1];
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.countRoutes(3, 4) == 10, "story");
        check(s.countRoutes(1, 5) == 1, "one row");
        check(s.countRoutes(10, 10) == 48620, "big");
    }
}
