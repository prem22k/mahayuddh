import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        TreeMap<Integer, String> booked = new TreeMap<>();
        booked.put(1400, "Ravi");
        booked.put(900, "Asha");
        booked.put(1130, "Meena");

        for (int time : booked.keySet()) {
            System.out.println(time + " " + booked.get(time));
        }
        int next = booked.ceilingKey(1000);
        System.out.println("next: " + booked.get(next));
    }
}
