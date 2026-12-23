public class Main {
    static class Wallet {
        private int money;

        Wallet(int start) {
            money = start;
        }
        void add(int amount) {
            money = money + amount;
        }
        boolean spend(int amount) {
            if (amount > money) {
                return false;
            }
            money = money - amount;
            return true;
        }
        int balance() {
            return money;
        }
    }

    public static void main(String[] args) {
        Wallet mine = new Wallet(100);
        Wallet yours = new Wallet(10);
        mine.add(50);
        mine.spend(30);
        if (!yours.spend(30)) {
            System.out.println("not enough");
        }
        System.out.println(mine.balance() + " " + yours.balance());
    }
}
