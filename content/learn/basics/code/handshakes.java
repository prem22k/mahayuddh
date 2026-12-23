public class Main {
    public static void main(String[] args) {
        int n = 10;
        int steps = 0;

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                steps = steps + 1;
            }
        }

        System.out.println(steps);
    }
}
