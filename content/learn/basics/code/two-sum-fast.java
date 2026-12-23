import java.util.HashMap;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[] {seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }

    public static void main(String[] args) {
        int[] a = twoSum(new int[] {4, 11, 7, 2}, 9);
        System.out.println(a[0] + " " + a[1]);
        int[] b = twoSum(new int[] {3, 3}, 6);
        System.out.println(b[0] + " " + b[1]);
    }
}
