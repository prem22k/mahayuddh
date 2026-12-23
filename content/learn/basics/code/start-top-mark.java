import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> marks = new ArrayList<>(List.of(62, 91, 78, 85));
        Collections.sort(marks);
        System.out.println("Highest: " + marks.get(marks.size() - 1));
    }
}
