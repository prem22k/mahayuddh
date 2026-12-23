import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> v = new ArrayList<>(List.of(5, 2, 8, 2, 9));

        System.out.println(Collections.max(v));
        System.out.println(Collections.min(v));
        int total = 0;
        for (int x : v) total = total + x;
        System.out.println(total);
        System.out.println(Collections.frequency(v, 2));
        System.out.println(v.indexOf(8));

        Collections.reverse(v);
        Collections.swap(v, 0, 4);
        for (int x : v) {
            System.out.print(x + " ");
        }
        System.out.println();
    }
}
