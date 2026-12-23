public class Main {
    public static void main(String[] args) {
        int height = 130;
        int age = 9;
        boolean withAdult = true;

        if (height >= 120 && (age >= 10 || withAdult)) {
            System.out.println("ride");
        } else {
            System.out.println("wait");
        }

        if (!withAdult) {
            System.out.println("alone");
        }
    }
}
