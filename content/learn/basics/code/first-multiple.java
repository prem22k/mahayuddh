public class Main {
    public static void main(String[] args) {
        int number = 50;

        while (true) {
            if (number % 7 == 0) {
                break;
            }
            number = number + 1;
        }

        System.out.println(number);
    }
}
