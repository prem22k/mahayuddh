import java.util.HashSet;

public class Main {
    static boolean hasPair(int[] nums, int target) {
        HashSet<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (seen.contains(target - x)) {
                return true;
            }
            seen.add(x);
        }
        return false;
    }

    static void report(boolean found) {
        if (found) {
            System.out.println("yes");
        } else {
            System.out.println("no");
        }
    }

    public static void main(String[] args) {
        report(hasPair(new int[] {8, 5, 1, 9}, 10));
        report(hasPair(new int[] {5}, 10));
    }
}
