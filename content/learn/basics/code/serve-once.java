import java.util.ArrayDeque;
import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        int[] tokens = {7, 3, 7, 9, 3};
        HashSet<Integer> seen = new HashSet<>();
        ArrayDeque<Integer> line = new ArrayDeque<>();

        for (int token : tokens) {
            if (!seen.contains(token)) {
                seen.add(token);
                line.add(token);
            }
        }

        while (!line.isEmpty()) {
            System.out.println(line.remove());
        }
    }
}
