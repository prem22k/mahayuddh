import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        TreeSet<Integer> scores = new TreeSet<>(List.of(41, 18, 77, 56));
        scores.add(9);
        scores.remove(77);

        System.out.println(scores.first());
        System.out.println(scores.last());
    }
}
