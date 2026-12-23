import java.util.*;
// ---- code ----
class Solution {
    public int mostFilms(int[][] films) {
        Arrays.sort(films, Comparator.comparingInt(film -> film[1]));
        int seen = 0;
        int freeAt = 0;
        for (int[] film : films) {
            int start = film[0], end = film[1];
            if (start >= freeAt) {
                seen = seen + 1;
                freeAt = end;
            }
        }
        return seen;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        check(s.mostFilms(new int[][]{{1, 8}, {2, 4}, {5, 7}, {7, 8}, {4, 6}}) == 3, "story");
        check(s.mostFilms(new int[][]{{1, 2}, {2, 3}}) == 2, "touch");
        check(s.mostFilms(new int[][]{}) == 0, "empty");
    }
}
