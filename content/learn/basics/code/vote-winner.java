import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        String[] votes = {"coffee", "tea", "lassi", "tea", "coffee", "tea"};
        HashMap<String, Integer> count = new HashMap<>();
        String winner = "";

        for (String drink : votes) {
            count.put(drink, count.getOrDefault(drink, 0) + 1);
            if (count.get(drink) > count.getOrDefault(winner, 0)) {
                winner = drink;
            }
        }

        System.out.println(winner + " " + count.get(winner));
    }
}
