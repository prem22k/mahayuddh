import java.util.ArrayList;
import java.util.List;

public class Main {
    record Card(int width, int height) {}

    static int compare(Card a, Card b) {
        if (a.width() != b.width()) {
            return Integer.compare(a.width(), b.width());
        }
        return Integer.compare(b.height(), a.height());
    }

    public static void main(String[] args) {
        ArrayList<Card> cards = new ArrayList<>(List.of(new Card(6, 4),
            new Card(5, 4), new Card(6, 7), new Card(2, 3)));

        cards.sort(Main::compare);
        for (Card card : cards) {
            System.out.println(card.width() + " " + card.height());
        }
    }
}
