public class Main {
    public static void main(String[] args) {
        int sweets = 17;
        int friends = 5;

        int each = sweets / friends;
        int left = sweets % friends;

        System.out.println(each + " " + left);
    }
}
