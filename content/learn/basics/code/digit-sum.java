public class Main {
    public static void main(String[] args) {
        int n = 4729;
        int total = 0;

        while (n > 0) {
            total = total + n % 10;
            n = n / 10;
        }

        System.out.println(total);
    }
}
