import java.util.ArrayList;

public class Main {
    static class Counter {
        private int total = 0;
        private ArrayList<Integer> past = new ArrayList<>();

        void press(int amount) {
            total += amount;
            past.add(amount);
        }
        void undo() {
            total -= past.remove(past.size() - 1);
        }
        int value() {
            return total;
        }
    }

    public static void main(String[] args) {
        Counter c = new Counter();
        c.press(5);
        c.press(3);
        c.press(10);
        System.out.println(c.value());
        c.undo();
        c.undo();
        System.out.println(c.value());
    }
}
