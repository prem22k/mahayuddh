public class Main {
    public static void main(String[] args) {
        int[][] seats = {{1, 0, 0, 1}, {0, 0, 1, 0}, {1, 1, 0, 0}};

        for (int r = 0; r < 3; r++) {
            String line = "";
            for (int c = 0; c < 4; c++) {
                if (seats[r][c] == 1) {
                    line = line + "X";
                } else {
                    line = line + ".";
                }
            }
            System.out.println(line);
        }
    }
}
