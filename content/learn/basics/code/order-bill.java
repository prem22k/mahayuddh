import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, Integer> price = new HashMap<>();
        price.put("tea", 20);
        price.put("bun", 15);
        String[] order = {"tea", "bun", "tea"};
        int total = 0;

        for (String item : order) {
            total = total + price.get(item);
        }

        System.out.println(total);
    }
}
