import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        String[] votes = {"tea", "coffee", "tea", "lassi", "tea", "coffee"};
        HashMap<String, Integer> count = new HashMap<>();

        for (String drink : votes) {
            count.put(drink, count.getOrDefault(drink, 0) + 1);
        }

        System.out.println("tea " + count.get("tea"));
        System.out.println("coffee " + count.get("coffee"));
        System.out.println("lassi " + count.get("lassi"));
    }
}
