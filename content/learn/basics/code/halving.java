public class Main {
    public static void main(String[] args) {
        int n = 1000000;
        int steps = 0;

        while (n > 1) {
            n = n / 2;
            steps = steps + 1;
        }

        System.out.println(steps);
    }
}
