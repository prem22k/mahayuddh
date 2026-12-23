import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, Integer> price = new HashMap<>();
        price.put("tea", 20);
        price.put("bun", 15);
        price.put("tea", 25);

        System.out.println(price.get("tea"));
        System.out.println(price.size());
        if (!price.containsKey("cake")) {
            System.out.println("no cake");
        }
    }
}
