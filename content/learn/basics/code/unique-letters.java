import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        String word = "banana";
        HashSet<Character> letters = new HashSet<>();

        for (int i = 0; i < word.length(); i++) {
            letters.add(word.charAt(i));
        }

        System.out.println(letters.size());
    }
}
