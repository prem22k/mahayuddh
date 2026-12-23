import java.util.ArrayList;
import java.util.List;

public class Main {
    record Student(String name, int mark) {}

    static int compare(Student a, Student b) {
        if (a.mark() != b.mark()) {
            return b.mark() - a.mark();
        }
        return a.name().compareTo(b.name());
    }

    public static void main(String[] args) {
        ArrayList<Student> students = new ArrayList<>(List.of(new Student("Ravi", 72),
            new Student("Meena", 91), new Student("Asha", 72), new Student("Kabir", 85)));

        students.sort(Main::compare);
        for (Student s : students) {
            System.out.println(s.name() + " " + s.mark());
        }
    }
}
