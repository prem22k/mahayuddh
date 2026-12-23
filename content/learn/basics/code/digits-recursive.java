public class Main {
    static int digitTotal(int n) {
        if (n == 0) {
            return 0;
        }
        return n % 10 + digitTotal(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digitTotal(4729));
    }
}
