import java.util.ArrayList;
import java.util.List;

public class Main {
    record Student(int year, int mark) {}

    static int compare(Student a, Student b) {
        if (a.year() != b.year()) {
            return Integer.compare(a.year(), b.year());
        }
        return Integer.compare(b.mark(), a.mark());
    }

    public static void main(String[] args) {
        ArrayList<Student> students = new ArrayList<>(List.of(new Student(9, 60),
            new Student(8, 75), new Student(9, 88), new Student(8, 91)));

        students.sort(Main::compare);
        for (Student s : students) {
            System.out.println(s.year() + " " + s.mark());
        }
    }
}
