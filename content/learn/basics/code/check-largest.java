public class Main {
    static int largest(int[] v) {
        int best = v[0];
        for (int x : v) {
            if (x > best) {
                best = x;
            }
        }
        return best;
    }

    static String check(int got, int want) {
        if (got == want) {
            return "PASS";
        }
        return "FAIL";
    }

    public static void main(String[] args) {
        System.out.println(check(largest(new int[] {3, 9, 2}), 9));
        System.out.println(check(largest(new int[] {7}), 7));
        System.out.println(check(largest(new int[] {-8, -3, -5}), -3));
    }
}
