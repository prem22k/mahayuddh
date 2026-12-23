import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        int[] tokens = {4, 9, 2, 9, 4};
        HashSet<Integer> seen = new HashSet<>();

        for (int token : tokens) {
            if (seen.contains(token)) {
                System.out.println(token);
                break;
            }
            seen.add(token);
        }
    }
}
