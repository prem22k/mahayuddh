public class Main {
    public static void main(String[] args) {
        int money = 0;
        int weeks = 0;

        while (money < 500) {
            money = money + 150;
            weeks = weeks + 1;
        }

        System.out.println(weeks + " " + money);
    }
}
