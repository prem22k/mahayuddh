import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> scores = new ArrayList<>(List.of(41, 18, 77, 25, 56));

        scores.sort(Collections.reverseOrder());

        System.out.println(scores.get(1));
    }
}
