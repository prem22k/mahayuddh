public class Main {
    static int sumUpTo(int n) {
        int total = 0;
        for (int i = 1; i <= n; i++) {
            total = total + i;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(sumUpTo(5));
        System.out.println(sumUpTo(10));
    }
}
