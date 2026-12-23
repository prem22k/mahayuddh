public class Main {
    public static void main(String[] args) {
        int[] runs = {12, 7, 25, 3, 18};
        int n = runs.length;

        runs[1] = 9;

        System.out.println(runs[0] + " " + runs[1] + " " + runs[n - 1]);
    }
}
