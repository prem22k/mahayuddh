import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        int[] marks = {62, 28, 90, 31, 45};
        ArrayList<Integer> passed = new ArrayList<>();

        for (int i = 0; i < 5; i++) {
            if (marks[i] >= 35) {
                passed.add(marks[i]);
            }
        }

        System.out.println(passed.size());
        for (int mark : passed) {
            System.out.println(mark);
        }
    }
}
