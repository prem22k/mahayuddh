import java.util.ArrayDeque;

public class Main {
    public static void main(String[] args) {
        ArrayDeque<String> pages = new ArrayDeque<>();
        pages.push("home");
        pages.push("shop");
        pages.push("shoe");
        pages.pop();
        System.out.println(pages.peek());

        ArrayDeque<String> line = new ArrayDeque<>();
        line.add("Asha");
        line.add("Ravi");
        line.add("Meena");
        line.remove();
        System.out.println(line.peek());
    }
}
