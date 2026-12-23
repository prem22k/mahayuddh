public class Main {
    public static void main(String[] args) {
        int n = 90210;
        int digits = 0;

        while (n > 0) {
            digits = digits + 1;
            n = n / 10;
        }

        System.out.println(digits);
    }
}
