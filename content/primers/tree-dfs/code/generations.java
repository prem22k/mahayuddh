// ---- code ----
class Person {
    String name;
    Person left;   // one child, or null
    Person right;  // other child, or null
    Person(String name, Person left, Person right) {
        this.name = name; this.left = left; this.right = right;
    }
}

class Solution {
    public int generations(Person person) {
        if (person == null) {
            return 0;
        }
        int left = generations(person.left);
        int right = generations(person.right);
        return 1 + Math.max(left, right);
    }
}
// ---- checks ----
class Main {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

    static Person make(String name, Person left, Person right) { return new Person(name, left, right); }
    static Person leaf(String name) { return new Person(name, null, null); }

    public static void main(String[] args) {
        Solution s = new Solution();
        Person dev = make("Dev", leaf("Esha"), null);
        Person anil = make("Anil", leaf("Cyra"), dev);
        Person bina = make("Bina", null, leaf("Femi"));
        check(s.generations(make("Lata", anil, bina)) == 4, "family");
        check(s.generations(bina) == 2, "bina");
        check(s.generations(make("Bina", null, make("Femi", leaf("Gita"), null))) == 3, "one more");
        check(s.generations(leaf("Esha")) == 1, "leaf");
        check(s.generations(null) == 0, "empty");
    }
}
