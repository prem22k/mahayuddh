public class Main {
    public static void main(String[] args) {
        String name = "Asha";
        String greeting = "Hi " + name;

        System.out.println(name.length() + " " + name.charAt(0));
        System.out.println(greeting);

        if (name.equals("Asha")) {
            System.out.println("same");
        }
    }
}
