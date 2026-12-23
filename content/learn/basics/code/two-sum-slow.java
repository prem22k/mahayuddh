public class Main {
    static int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] {i, j};
                }
            }
        }
        return new int[] {};
    }

    public static void main(String[] args) {
        int[] answer = twoSum(new int[] {4, 11, 7, 2}, 9);
        System.out.println(answer[0] + " " + answer[1]);
    }
}
