import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        TreeSet<Integer> v = new TreeSet<>(List.of(7, 3, 7, 1, 3));
        int total = 0;
        for (int x : v) total = total + x;

        System.out.println(v.size());
        System.out.println(total);
    }
}
