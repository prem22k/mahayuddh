public class Main {
    public static void main(String[] args) {
        int[] runs = {12, 7, 25, 3, 18};
        int n = runs.length;
        int best = runs[0];

        for (int i = 1; i < n; i++) {
            if (runs[i] > best) {
                best = runs[i];
            }
        }

        System.out.println(best);
    }
}
