import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> v = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        int left = 0;
        int right = 4;

        while (left < right) {
            Collections.swap(v, left, right);
            left++;
            right--;
        }

        for (int x : v) {
            System.out.print(x + " ");
        }
        System.out.println();
    }
}
