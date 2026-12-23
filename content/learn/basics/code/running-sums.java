import java.util.ArrayList;

public class Main {
    static class NumArray {
        private ArrayList<Integer> upTo = new ArrayList<>();

        NumArray(int[] nums) {
            upTo.add(0);
            for (int n : nums) {
                upTo.add(upTo.get(upTo.size() - 1) + n);
            }
        }
        int sumRange(int left, int right) {
            return upTo.get(right + 1) - upTo.get(left);
        }
    }

    public static void main(String[] args) {
        NumArray a = new NumArray(new int[] {3, 1, 4, 1, 5});
        System.out.println(a.sumRange(0, 2));
        System.out.println(a.sumRange(1, 4));
    }
}
