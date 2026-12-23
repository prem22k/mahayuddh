public class Main {
    static int quickSum(int n) {
        return n * (n + 1) / 2;
    }

    public static void main(String[] args) {
        System.out.println(quickSum(100));
        System.out.println(quickSum(10000));
    }
}
