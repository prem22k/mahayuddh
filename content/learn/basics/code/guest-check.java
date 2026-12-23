import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        HashSet<String> inside = new HashSet<>();
        inside.add("Asha");
        inside.add("Ravi");
        inside.add("Asha");

        System.out.println(inside.size());
        if (inside.contains("Ravi")) {
            System.out.println("Ravi is in");
        }
        inside.remove("Ravi");
        System.out.println(inside.size());
    }
}
