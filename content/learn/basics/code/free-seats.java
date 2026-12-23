public class Main {
    public static void main(String[] args) {
        int[][] seats = {{1, 0, 0, 1}, {0, 0, 1, 0}, {1, 1, 0, 0}};
        int empty = 0;

        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 4; c++) {
                if (seats[r][c] == 0) {
                    empty = empty + 1;
                }
            }
        }

        System.out.println(empty);
    }
}
