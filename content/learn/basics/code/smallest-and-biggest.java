public class Main {
    record Ends(int small, int big) {}

    static Ends ends(int a, int b, int c) {
        int small = a;
        int big = a;
        if (b < small) small = b;
        if (c < small) small = c;
        if (b > big) big = b;
        if (c > big) big = c;
        return new Ends(small, big);
    }

    public static void main(String[] args) {
        Ends result = ends(30, 12, 45);
        System.out.println(result.small() + " " + result.big());
    }
}
