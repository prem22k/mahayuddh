import java.util.Collections;
import java.util.PriorityQueue;

public class Main {
    public static void main(String[] args) {
        int[] scores = {41, 18, 77, 25, 56};
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());

        for (int score : scores) {
            heap.add(score);
        }

        for (int i = 0; i < 3; i++) {
            System.out.println(heap.poll());
        }
    }
}
