import java.util.*;

// ---- code ----
class Person {
    String name;
    List<Person> calls;  // the people this one phones
    Person(String name, Person... calls) { this.name = name; this.calls = List.of(calls); }
}

class Solution {
    public List<List<String>> callRounds(Person first) {
        List<List<String>> answer = new ArrayList<>();
        List<Person> thisRound = List.of(first);
        while (!thisRound.isEmpty()) {
            List<String> names = new ArrayList<>();
            List<Person> nextRound = new ArrayList<>();
            for (Person person : thisRound) {
                names.add(person.name);
                nextRound.addAll(person.calls);
            }
            answer.add(names);
            thisRound = nextRound;
        }
        return answer;
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    public static void main(String[] args) {
        Solution s = new Solution();
        Person uma = new Person("Uma", new Person("Xia"));
        Person sana = new Person("Sana", uma, new Person("Vik"));
        Person tom = new Person("Tom", new Person("Wen"));
        check(s.callRounds(new Person("Rao", sana, tom)).equals(List.of(List.of("Rao"), List.of("Sana", "Tom"), List.of("Uma", "Vik", "Wen"), List.of("Xia"))), "chain");
        check(s.callRounds(new Person("Rao")).equals(List.of(List.of("Rao"))), "alone");
    }
}
