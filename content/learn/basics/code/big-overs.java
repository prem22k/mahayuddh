public class Main {
    public static void main(String[] args) {
        int[] runs = {12, 7, 25, 3, 18};
        int n = runs.length;
        int count = 0;

        for (int i = 0; i < n; i++) {
            if (runs[i] > 10) {
                count = count + 1;
            }
        }

        System.out.println(count);
    }
}
