import java.util.List;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        TreeSet<Integer> buses = new TreeSet<>(List.of(930, 815, 1045, 700));

        System.out.println(buses.ceiling(900));
        System.out.println(buses.floor(900));
        if (buses.ceiling(1100) == null) {
            System.out.println("no bus");
        }
    }
}
