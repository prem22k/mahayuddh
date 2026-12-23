public class Main {
    static int oneLoop(int n) {
        int steps = 0;
        for (int i = 0; i < n; i++) {
            steps = steps + 1;
        }
        return steps;
    }

    static int twoLoops(int n) {
        int steps = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                steps = steps + 1;
            }
        }
        return steps;
    }

    public static void main(String[] args) {
        int[] sizes = {10, 100, 1000};
        for (int k = 0; k < 3; k++) {
            int n = sizes[k];
            System.out.println(n + " " + oneLoop(n) + " " + twoLoops(n));
        }
    }
}
