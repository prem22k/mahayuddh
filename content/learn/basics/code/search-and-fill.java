import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        List<Integer> start = List.of(5, 2, 8, 2, 9);
        ArrayList<Integer> v = new ArrayList<>(new TreeSet<>(start));

        for (int x : v) {
            System.out.print(x + " ");
        }
        System.out.println();
        System.out.println(Collections.binarySearch(v, 8));

        ArrayList<Integer> tally = new ArrayList<>(Collections.nCopies(4, 0));
        System.out.println(tally.size() + " " + tally.get(3));
    }
}
