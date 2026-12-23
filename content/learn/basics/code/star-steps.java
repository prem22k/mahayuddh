public class Main {
    public static void main(String[] args) {
        for (int r = 1; r <= 4; r++) {
            String line = "";
            for (int c = 0; c < r; c++) {
                line = line + "*";
            }
            System.out.println(line);
        }
    }
}
