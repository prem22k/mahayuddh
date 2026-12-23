import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> scores = new ArrayList<>(List.of(41, 18, 77, 18, 56));

        Collections.sort(scores);
        for (int score : scores) {
            System.out.print(score + " ");
        }
        System.out.println();

        scores.sort(Collections.reverseOrder());
        for (int score : scores) {
            System.out.print(score + " ");
        }
        System.out.println();
    }
}
