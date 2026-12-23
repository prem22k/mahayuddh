import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> runs = new ArrayList<>();
        runs.add(12);
        runs.add(7);
        runs.add(25);
        runs.add(3);
        runs.remove(runs.size() - 1);
        runs.add(0, 9);

        System.out.println(runs.size());
        for (int score : runs) {
            System.out.println(score);
        }
    }
}
