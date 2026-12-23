import java.util.PriorityQueue;

public class Main {
    record Patient(String name, int urgency) {}

    static int compare(Patient a, Patient b) {
        if (a.urgency() != b.urgency()) {
            return Integer.compare(b.urgency(), a.urgency());
        }
        return a.name().compareTo(b.name());
    }

    public static void main(String[] args) {
        PriorityQueue<Patient> line = new PriorityQueue<>(Main::compare);
        line.add(new Patient("Ravi", 2));
        line.add(new Patient("Meena", 5));
        line.add(new Patient("Asha", 2));

        while (!line.isEmpty()) {
            System.out.println(line.poll().name());
        }
    }
}
