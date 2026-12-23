public class Main {
    public static void main(String[] args) {
        String word = "education";
        int count = 0;

        for (int i = 0; i < word.length(); i++) {
            char c = word.charAt(i);
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
                count = count + 1;
            }
        }

        System.out.println(count);
    }
}
