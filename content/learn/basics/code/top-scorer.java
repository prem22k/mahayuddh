public class Main {
    record Player(String name, int runs) {}

    public static void main(String[] args) {
        Player[] team = {new Player("Asha", 34), new Player("Ravi", 71), new Player("Meena", 58)};
        Player best = team[0];

        for (Player player : team) {
            if (player.runs() > best.runs()) {
                best = player;
            }
        }

        System.out.println(best.name() + " " + best.runs());
    }
}
