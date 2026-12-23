public class Main {
    static int cost(int price, int count) {
        return price * count;
    }

    public static void main(String[] args) {
        int tea = cost(20, 3);
        int buns = cost(15, 2);
        System.out.println(tea + buns);
    }
}
