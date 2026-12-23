public class Main {
    static int bigger(int a, int b) {
        if (a > b) {
            return a;
        }
        return b;
    }

    static int biggest(int a, int b, int c) {
        return bigger(bigger(a, b), c);
    }

    public static void main(String[] args) {
        System.out.println(biggest(12, 45, 30));
    }
}
