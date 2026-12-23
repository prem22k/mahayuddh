import java.util.ArrayList;
import java.util.List;

public class Main {
    record Item(String name, int price) {}

    static int byPrice(Item a, Item b) {
        return Integer.compare(a.price(), b.price());
    }

    public static void main(String[] args) {
        ArrayList<Item> menu = new ArrayList<>(List.of(
            new Item("tea", 20), new Item("samosa", 12), new Item("juice", 40)));
        menu.add(new Item("bun", 15));

        menu.sort(Main::byPrice);
        for (Item item : menu) {
            System.out.println(item.name() + " " + item.price());
        }
    }
}
