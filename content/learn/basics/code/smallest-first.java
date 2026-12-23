import java.util.Collections;
import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        PriorityQueue<Integer> small = new PriorityQueue<>();
        PriorityQueue<Integer> big = new PriorityQueue<>(Collections.reverseOrder());
        int[] times = {30, 12, 45, 20};

        for (int time : times) {
            small.add(time);
            big.add(time);
        }

        System.out.println(small.peek() + " " + big.peek());
        small.poll();
        big.poll();
        System.out.println(small.peek() + " " + big.peek());
    }
}
