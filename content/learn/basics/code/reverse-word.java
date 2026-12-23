public class Main {
    public static void main(String[] args) {
        String word = "chai";
        String out = "";

        for (int i = 0; i < word.length(); i++) {
            out = word.charAt(i) + out;
        }

        System.out.println(out);
    }
}
