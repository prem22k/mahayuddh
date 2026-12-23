import java.util.ArrayDeque;

public class Main {
    public static void main(String[] args) {
        String word = "stack";
        ArrayDeque<Character> letters = new ArrayDeque<>();
        for (int i = 0; i < word.length(); i++) {
            letters.push(word.charAt(i));
        }

        String out = "";
        while (!letters.isEmpty()) {
            out = out + letters.pop();
        }
        System.out.println(out);
    }
}
