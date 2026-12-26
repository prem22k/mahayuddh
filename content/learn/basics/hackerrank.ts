import type { Practice } from "../types.ts";
import { hackerRankUrl } from "../../../lib/platforms.ts";

// Small HackerRank exercises under each lesson, easiest first. The notes and hints are our own words.
// A question may only need what its lesson and the earlier ones teach; anything extra goes in the hint.
type Lang = NonNullable<Practice["lang"]>;

function question(
  lang: Lang | undefined,
  slug: string,
  title: string,
  difficulty: "Easy" | "Medium",
  note: string,
  hint: string,
  watch?: string,
): Practice {
  return { lang, title, href: hackerRankUrl(slug), difficulty, note, hint, watch };
}

/** The same advice works in all three languages. */
const all = (slug: string, title: string, difficulty: "Easy" | "Medium", note: string, hint: string, watch?: string) =>
  question(undefined, slug, title, difficulty, note, hint, watch);
const cpp = (slug: string, title: string, difficulty: "Easy" | "Medium", note: string, hint: string, watch?: string) =>
  question("cpp", slug, title, difficulty, note, hint, watch);
const java = (slug: string, title: string, difficulty: "Easy" | "Medium", note: string, hint: string, watch?: string) =>
  question("java", slug, title, difficulty, note, hint, watch);
const python = (slug: string, title: string, difficulty: "Easy" | "Medium", note: string, hint: string, watch?: string) =>
  question("python", slug, title, difficulty, note, hint, watch);

const exactText = "The output must match letter for letter, including capitals, commas and full stops.";

/** Some HackerRank editors start empty, and the course never teaches reading input. This is the smallest program that does. */
export const starterPrograms: Record<Lang, string> = {
  cpp: `// Lets you use cin and cout.
#include <iostream>
// Lets you use string.
#include <string>
// So you can write cin, not std::cin.
using namespace std;
// The program starts here.
int main() {
    // Make room for a number.
    int n;
    // Make room for a word.
    string word;
    // Read the number, then the word.
    cin >> n >> word;
    // Print the number.
    cout << n << endl;
    // Print the word.
    cout << word << endl;
}`,
  java: `// Lets you use Scanner.
import java.util.*;
// HackerRank wants this class name.
public class Solution {
    // The program starts here.
    public static void main(String[] args) {
        // Gets ready to read input.
        Scanner in = new Scanner(System.in);
        // Read a number.
        int n = in.nextInt();
        // Read a word.
        String word = in.next();
        // Print the number.
        System.out.println(n);
        // Print the word.
        System.out.println(word);
    }
}`,
  python: `# Read a line and make it a number.
n = int(input())
# Read the next line: a word.
word = input()
# Print the number.
print(n)
# Print the word.
print(word)`,
};

export const hackerrank: Record<string, Practice[]> = {
  "first-program": [
    cpp("cpp-hello-world", 'Say "Hello, World!" With C++', "Easy", "Print the line `Hello, World!`.", "The editor already has a line that prints it, using `printf`. Try replacing it with your own `cout` line.", exactText),
    java("welcome-to-java", "Welcome to Java!", "Easy", "Print two greeting lines, one under the other.", "Use one `System.out.println` for each line, inside `main`.", exactText),
    python("py-hello-world", 'Say "Hello, World!" With Python', "Easy", "Print the line `Hello, World!`.", "The editor has a `print` with nothing between the quotes. Put the text there.", exactText),
  ],
  variables: [
    cpp("cpp-input-and-output", "Input and Output", "Easy", "Read three whole numbers and print their total.", "Make three `int` variables and fill them with `cin >> a >> b >> c;`. `cin` reads what is typed in. If the editor is empty, write the whole program, `#include` and `main` too."),
    java("java-stdin-and-stdout-1", "Java Stdin and Stdout I", "Easy", "Read three whole numbers and print each on its own line.", "The editor reads the first one with `scan.nextInt()`. Do the same for two more variables, then print all three."),
    java("java-stdin-stdout", "Java Stdin and Stdout II", "Easy", "Read a whole number, a decimal number and a line of text, then print them in reverse order.", "Use `scan.nextDouble()` for the decimal and `scan.nextLine()` for the text.", "After reading a number, the rest of that line is still waiting. Call `scan.nextLine()` once to skip it before reading the text."),
  ],
  numbers: [
    all("solve-me-first", "Solve Me First", "Easy", "Give back the sum of two numbers.", "The code that reads and prints is written for you. Between the given lines, write `return a + b` in your language's style."),
    python("python-arithmetic-operators", "Arithmetic Operators", "Easy", "Print the sum, difference and product of two numbers.", "`a` and `b` are already read for you. Write three `print` lines.", "The difference is the first number minus the second."),
    python("python-division", "Python: Division", "Easy", "Divide two numbers in both ways: whole and decimal.", "Print `a // b` first, then `a / b`."),
    python("python-integers-come-in-all-sizes", "Integers Come In All Sizes", "Easy", "Read four numbers and add one big power to another.", "Read each with `int(input())`. `a ** b` means `a` multiplied by itself `b` times."),
  ],
  decisions: [
    cpp("c-tutorial-conditional-if-else", "Conditional Statements", "Easy", "Print a number from 1 to 9 as a word, or say it is greater than 9.", "Check `n == 1`, then use `else if` for each next number. The last `else` handles everything bigger.", "`Greater than 9` has a capital G. The number words are all small letters."),
    java("java-if-else", "Java If-Else", "Easy", "Print `Weird` or `Not Weird` from whether a number is odd or even, and its size.", "Check odd first with `n % 2 != 0`. For even numbers, check the range 6 to 20 with `&&`.", "Both ends count: 6 and 20 are inside the range."),
    python("py-if-else", "Python If-Else", "Easy", "Print `Weird` or `Not Weird` from whether a number is odd or even, and its size.", "Check odd first with `n % 2 != 0`. For even numbers, check the range 6 to 20 with `and`.", "Both ends count: 6 and 20 are inside the range."),
  ],
  loops: [
    cpp("c-tutorial-for-loop", "For Loop", "Easy", "For every number from `a` to `b`, print its word, or `even` or `odd`.", "Read both with `cin >> a >> b;`. Loop from `a` up to `b`, and put an `if` chain inside.", "`b` is included, so the loop test is `<=`."),
    java("java-loops-i", "Java Loops I", "Easy", "Print the first ten multiples of a number, like a times table.", "Loop `i` from 1 to 10 and print the line by joining numbers and text with `+`.", "Keep the spaces around `x` and `=`, as in `2 x 1 = 2`."),
    python("python-loops", "Loops", "Easy", "Print the square of every number from 0 up to, not including, `n`.", "`range(n)` already stops before `n`. Print `i * i` inside the loop."),
    python("python-print", "Print Function", "Easy", "Print the numbers 1 to `n` side by side with no spaces.", "Inside a loop, `print(i, end=\"\")` prints without moving to a new line.", "`n` itself must be printed, so loop to `n + 1`."),
    all("utopian-tree", "Utopian Tree", "Easy", "A tree doubles, then grows by 1, in turns. Find its height after `n` turns.", "Write inside the function you're given. Start at 1, loop over the turns, and use `%` to see which kind of turn it is. End with `return`."),
    java("java-loops", "Java Loops II", "Easy", "For each query, print a row of numbers that grows by doubling steps.", "Keep a running total that starts at `a`, and a step that starts at `b`. Each turn, add the step, print, then double the step.", "Each query's numbers go on one line, separated by spaces."),
  ],
  "while-loops": [
    java("java-end-of-file", "Java End-of-file", "Easy", "Read lines until there are none left, and number each one.", "Make a `Scanner` called `in` and loop `while (in.hasNext())`, reading with `in.nextLine()`. If the editor is empty, write `import java.util.*;` and `public class Solution` yourself.", "The numbering starts at 1."),
    all("find-digits", "Find Digits", "Easy", "Count how many digits of a number divide it with nothing left over.", "Write inside the function you're given. Copy the number, then peel off digits with `% 10` and divide by 10. `return` the count.", "A digit can be 0, and dividing by 0 crashes. Check for it first."),
    all("beautiful-days-at-the-movies", "Beautiful Days at the Movies", "Easy", "Count days where the number minus its reverse divides evenly by `k`.", "Write inside the function you're given. Build the reverse with a `while` loop: `rev = rev * 10 + n % 10`. `return` the count.", "The loop destroys the number it reverses, so work on a copy. The difference can be negative, and that's fine."),
  ],
  functions: [
    cpp("c-tutorial-functions", "Functions", "Easy", "Write a function that returns the largest of four numbers.", "Write `max_of_four` above `main`. Start with the first number as the biggest, then compare the other three."),
    python("write-a-function", "Write a function", "Medium", "Return `True` if a year is a leap year.", "A leap year divides by 4. Years that divide by 100 don't count, unless they also divide by 400.", "`return` the answer. The editor already prints it."),
    all("cats-and-a-mouse", "Cats and a Mouse", "Easy", "Say which of two cats reaches a mouse first.", "Find each cat's distance to the mouse. If a difference is negative, flip its sign. Then compare the two.", "Return `Cat A`, `Cat B` or `Mouse C` exactly."),
    all("kangaroo", "Number Line Jumps", "Easy", "Two kangaroos keep jumping. Say whether they ever land on the same spot together.", "The one behind must jump further to catch up. Then the gap must divide evenly by the difference in jump length.", "Don't divide by zero when both jumps are the same length. Return `YES` or `NO` in capitals."),
  ],
  arrays: [
    cpp("arrays-introduction", "Arrays Introduction", "Easy", "Read a list of numbers and print it backwards.", "The count is at most 1000, so make `int a[1000];`. Fill it with `cin >> a[i]`, then loop from the last index down to 0."),
    java("java-1d-array-introduction", "Java 1D Array", "Easy", "Make an array and fill it with the numbers typed in.", "Read the size `n` with a `Scanner`, make `int[] a = new int[n];`, then read into `a[i]` in a loop. The locked code prints it."),
    cpp("simple-array-sum", "Simple Array Sum", "Easy", "Add up all the numbers in an array.", "`ar` works like an array, and `ar.size()` is its length. Keep a total and `return` it."),
    java("simple-array-sum", "Simple Array Sum", "Easy", "Add up all the numbers in a list.", "`ar` is a list: `ar.size()` is its length and `ar.get(i)` reads one value. `return` the total."),
    python("simple-array-sum", "Simple Array Sum", "Easy", "Add up all the numbers in a list.", "Loop over `ar`, keep a total, and `return` it."),
    cpp("birthday-cake-candles", "Birthday Cake Candles", "Easy", "Count how many times the largest number appears.", "First loop to find the tallest, then loop again to count it. `candles.size()` is the length."),
    java("birthday-cake-candles", "Birthday Cake Candles", "Easy", "Count how many times the largest number appears.", "First loop to find the tallest, then loop again to count it. Read values with `candles.get(i)`."),
    python("birthday-cake-candles", "Birthday Cake Candles", "Easy", "Count how many times the largest number appears.", "First loop to find the tallest, then loop again to count it."),
    cpp("a-very-big-sum", "A Very Big Sum", "Easy", "Add up numbers that are too big for `int`.", "Keep the total in a `long long`. `ar.size()` is the length.", "An `int` total overflows and gives a wrong number."),
    java("a-very-big-sum", "A Very Big Sum", "Easy", "Add up numbers that are too big for `int`.", "Keep the total in a `long`. Read values with `ar.get(i)`.", "An `int` total overflows and gives a wrong number."),
    python("compare-the-triplets", "Compare the Triplets", "Easy", "Compare two players' three scores and count the points each one wins.", "Loop over the three positions with two counters. `return [first, second]`.", "Equal scores give nobody a point."),
  ],
  strings: [
    cpp("c-tutorial-strings", "Strings", "Easy", "Print two words' lengths, the words joined, and the words with first letters swapped.", "Read both with `cin >> a >> b;`. To swap, save `a[0]` in a `char` before you overwrite it."),
    java("java-string-reverse", "Java String Reverse", "Easy", "Say whether a word reads the same backwards.", "Read it with `next()` from a `Scanner`. Build the reverse letter by letter, then compare with `.equals()`.", "Print `Yes` or `No` with only the first letter capital."),
    python("swap-case", "sWAP cASE", "Easy", "Turn small letters into capitals and capitals into small letters.", "Build a new string letter by letter, using `c.isupper()`, `c.lower()` and `c.upper()`. `return` it."),
    cpp("camelcase", "CamelCase", "Easy", "Count the words in text like `saveTheFile`.", "Every new word starts with a capital. `isupper(s[i])` checks that. Start the count at 1."),
    java("camelcase", "CamelCase", "Easy", "Count the words in text like `saveTheFile`.", "Every new word starts with a capital. `Character.isUpperCase(s.charAt(i))` checks that. Start the count at 1."),
    python("camelcase", "CamelCase", "Easy", "Count the words in text like `saveTheFile`.", "Every new word starts with a capital. `c.isupper()` checks that. Start the count at 1."),
    all("mars-exploration", "Mars Exploration", "Easy", "A message should repeat `SOS`. Count the letters that changed.", "Compare the letter at position `i` with letter `i % 3` of the text `SOS`."),
    all("hackerrank-in-a-string", "HackerRank in a String!", "Easy", "Check that the letters of `hackerrank` appear in order inside a word.", "Keep your place in `hackerrank`. Walk the word once, and move forward only when the letter matches.", "Other letters may sit in between. Return `YES` or `NO` in capitals."),
  ],
  grids: [
    all("staircase", "Staircase", "Easy", "Draw a right-aligned staircase of `#` signs.", "For row `i`, counting from 1, print `n - i` spaces, then `i` `#` signs.", "No space after the last `#` on a line."),
    all("diagonal-difference", "Diagonal Difference", "Easy", "Find the gap between the sums of the two diagonals of a square grid.", "In row `i`, one diagonal is at column `i` and the other at `n - 1 - i`. In Java, read a cell with `arr.get(i).get(j)`.", "The answer is never negative. Flip the sign if it is."),
    cpp("2d-array", "2D Array - DS", "Easy", "Find the hourglass shape with the biggest sum in a 6 by 6 grid.", "Try every top-left corner with row and column from 0 to 3, and add the seven cells.", "Sums can be negative, so don't start the best at 0. Start very low, such as -100."),
    java("java-2d-array", "Java 2D Array", "Easy", "Find the hourglass shape with the biggest sum in a 6 by 6 grid.", "Try every top-left corner with row and column from 0 to 3, and add the seven cells.", "Sums can be negative, so don't start the best at 0. Start very low, such as -100."),
    python("2d-array", "2D Array - DS", "Easy", "Find the hourglass shape with the biggest sum in a 6 by 6 grid.", "Try every top-left corner with row and column from 0 to 3, and add the seven cells.", "Sums can be negative, so don't start the best at 0. Start very low, such as -100."),
  ],
  lists: [
    cpp("vector-erase", "Vector-Erase", "Easy", "Remove one item, then a whole stretch of items, from a vector.", "`v.erase(v.begin() + i)` removes index `i`. With two markers, `erase` removes from the first up to before the second.", "The positions given start at 1, but indexes start at 0."),
    python("python-lists", "Lists", "Easy", "Follow typed commands that change a list.", "`parts = input().split()` cuts a line into words. Check `parts[0]`, and use `insert`, `remove`, `append`, `sort`, `pop` and `reverse`.", "The numbers in `parts` are text. Change them with `int()`."),
    all("array-left-rotation", "Left Rotation", "Easy", "Move the first `d` items of a list to the end.", "Build a new list: first add the items from index `d` onward, then the first `d` items. `return` it."),
    java("java-list", "Java List", "Easy", "Insert and delete items in a list, following commands.", "Read each command with `next()`. `list.add(i, x)` inserts at index `i` and `list.remove(i)` deletes index `i`."),
    java("java-arraylist", "Java Arraylist", "Easy", "Store lines of numbers, then answer what sits at a given line and position.", "Make a list of lists: `ArrayList<ArrayList<Integer>>`. Each line starts with how many numbers follow, so read with a `Scanner` and `nextInt()`.", "Positions start at 1. Print `ERROR!` when there is nothing there, including on an empty line."),
  ],
  sorting: [
    cpp("vector-sort", "Vector-Sort", "Easy", "Read numbers into a vector and print them in order.", "Read the count, `push_back` each number, then `sort(v.begin(), v.end())`."),
    python("find-second-maximum-number-in-a-list", "Find the Runner-Up Score!", "Easy", "Print the second highest score.", "Put the scores in a list and `sort` it. Walk back from the end to the first score smaller than the last.", "The top score can appear more than once."),
    all("mini-max-sum", "Mini-Max Sum", "Easy", "Find the smallest and biggest sums of four out of five numbers.", "Sort the numbers. The first four give the smallest sum and the last four the biggest.", "The sums can pass the `int` limit in C++ and Java. Use `long long` or `long`. Print both on one line."),
    all("closest-numbers", "Closest Numbers", "Easy", "Find every pair of numbers with the smallest gap between them.", "After sorting, the closest numbers are neighbours. Find the smallest gap first, then collect every pair that has it.", "Return all the pairs as one flat list, in order."),
  ],
  pairs: [
    java("java-sort", "Java Sort", "Easy", "Sort students by marks, then by name, then by ID.", "Use `sort` with your own compare rule. The `Student` class in the editor has methods that read each part.", "Higher marks come first, but names and IDs go from small to big."),
    python("nested-list", "Nested Lists", "Easy", "Print who has the second lowest grade.", "Keep `(score, name)` pairs and sort them. Find the first score above the lowest one.", "Several students may share that grade. Print their names in alphabetical order, one per line."),
    python("python-sort-sort", "Athlete Sort", "Medium", "Sort the rows of a table by one chosen column.", "Give `sort` a `key` function that returns `row[k]`.", "Rows with equal values must stay in their first order. Python's `sort` already does that."),
  ],
  "hash-maps": [
    cpp("cpp-maps", "Maps-STL", "Easy", "Keep students' marks and answer questions about them.", "An `unordered_map<string, int>` works here. `m[name] += marks` adds, and `m.erase(name)` removes.", "Printing a name that isn't there should show 0."),
    java("phone-book", "Java Map", "Easy", "Store names with phone numbers, then look names up.", "Use a `HashMap`. Names have spaces, so read them with `nextLine()`.", "After `nextInt()`, call `nextLine()` once to skip the rest of that line."),
    python("finding-the-percentage", "Finding the percentage", "Easy", "Print the average marks of one student.", "The dictionary is built for you. Look up the name, add the marks and divide by how many there are.", "Show exactly two decimals: `print(f\"{average:.2f}\")`."),
    all("sock-merchant", "Sales by Match", "Easy", "Count the pairs of socks with the same colour.", "Count each colour in a hash map. A count of `c` makes `c / 2` pairs, using whole division."),
    all("sparse-arrays", "Sparse Arrays", "Medium", "For each query word, count how often it appears in a list.", "Count the list once with a hash map, then look up each query.", "A word that never appears still needs a 0 in the answer."),
  ],
  sets: [
    cpp("cpp-sets", "Sets-STL", "Easy", "Add, remove and look for numbers in a set.", "Each line has a type and a number. Use `insert`, `erase` and `count` on an `unordered_set<int>`.", "Print `Yes` or `No` only for the third type."),
    java("java-hashset", "Java Hashset", "Easy", "After each pair of names, print how many different pairs you've seen.", "Join the two names with a space between, and add that text to a `HashSet`. Then print `size()`."),
    python("py-set-add", "Set .add()", "Easy", "Count the different country names.", "Read `n` with `int(input())`, `add` each of the next `n` lines from `input()` to a set, and print its `len`."),
    python("py-set-union", "Set .union() Operation", "Easy", "Count the students on at least one of two lists.", "Read each list with `set(input().split())`. `a | b` holds everything from both.", "The lines with the list sizes must be read too, even if you don't use them."),
    all("pangrams", "Pangrams", "Easy", "Say whether a sentence uses every letter of the alphabet.", "Put each letter in a set, all in small letters, and skip spaces. A full alphabet has 26.", "Return `pangram` or `not pangram`. Lower a letter with `tolower`, `Character.toLowerCase` or `lower()`."),
    python("symmetric-difference", "Symmetric Difference", "Easy", "Print the numbers that are in one set but not both.", "`a ^ b` gives exactly those. Read each line with `input().split()`.", "Sort them as numbers, not as text, and print one per line."),
  ],
  "stacks-and-queues": [
    all("reduced-string", "Super Reduced String", "Easy", "Keep deleting side by side equal letters, and return what's left.", "Use a stack. If the new letter equals the top, pop. If not, push it.", "Return `Empty String` when nothing is left."),
    all("maximum-element", "Maximum Element", "Easy", "Push and pop numbers, and report the biggest one in the stack.", "Keep a stack where each entry is the biggest so far. Each command is text: split off the number after the space.", "Looking through the whole stack for every report is too slow."),
    all("balanced-brackets", "Balanced Brackets", "Medium", "Check that every bracket closes in the right order.", "Push opening brackets. On a closing one, the top must be its partner.", "Brackets left on the stack at the end mean `NO`. So does closing when the stack is empty."),
  ],
  heaps: [
    all("jesse-and-cookies", "Jesse and Cookies", "Easy", "Mix the two least sweet cookies until all are sweet enough. Count the mixes.", "Put everything in a min-heap. Take two, push the first plus twice the second.", "Return -1 if one cookie is left and it's still not sweet enough."),
  ],
  "sorted-maps": [
    cpp("cpp-lower-bound", "Lower Bound-STL", "Easy", "For each query, find a number in a sorted list, or the next bigger one.", "`lower_bound(v.begin(), v.end(), x)` marks the first value not below `x`. Subtract `v.begin()` to get its index.", "Positions start at 1. Print `Yes` or `No`, then the position."),
  ],
  "handy-functions": [
    all("arrays-ds", "Arrays - DS", "Easy", "Return the array in reverse order.", "Your language has a ready call for this. Use it, then `return` the result."),
    all("the-hurdle-race", "The Hurdle Race", "Easy", "Find how many extra units of jump are needed to clear the tallest hurdle.", "Find the tallest hurdle with the ready-made largest-value call, then subtract `k`.", "If you can already jump high enough, the answer is 0, not negative."),
  ],
  recursion: [
    all("recursive-digit-sum", "Recursive Digit Sum", "Medium", "Keep adding a huge number's digits until one digit is left.", "The number arrives as text. Add its digits once, multiply by `k`, then recurse on that total.", "Don't build the repeated text, it's too long. The total can pass the `int` limit."),
    all("the-power-sum", "The Power Sum", "Medium", "Count the ways to write `x` as a sum of different numbers, each raised to power `n`.", "For each number from 1 upward, try both: use it or skip it. Stop when what's left is 0 or less than the next power."),
  ],
  classes: [
    cpp("c-tutorial-struct", "Structs", "Easy", "Group four details about a student into one type.", "A `struct` is like a class with everything public. Declare the four fields named in the editor's `cin` line.", "Put a `;` after the closing bracket."),
    cpp("c-tutorial-class", "Class", "Easy", "Write a `Student` class with methods that set and read four details.", "Keep the fields private and add the `set_` and `get_` methods the editor calls, plus `to_string`.", "`to_string` joins them with commas and no spaces. `to_string(age)` turns a number into text."),
    cpp("classes-objects", "Classes and Objects", "Easy", "Store five exam scores per student and total them.", "Write `input()`, which reads five numbers with `cin`, and `calculateTotalScore()`, which adds them.", "Both methods go under `public:`."),
    java("java-inheritance-1", "Java Inheritance I", "Easy", "Give the `Bird` class one more method.", "Add `void sing()` inside `Bird`, printing its line the way `fly` does. `main` already calls it.", "Print exactly `I am singing`."),
  ],
  nodes: [
    all("print-the-elements-of-a-linked-list", "Print the Elements of a Linked List", "Easy", "Print every value in a linked list.", "Start at `head` and move to the next node until there is none. Print one value per line."),
    all("insert-a-node-at-the-head-of-a-linked-list", "Insert a node at the head of a linked list", "Easy", "Add a new node at the front of a list.", "Make a node, point its `next` at the old head, and `return` the new node."),
    all("insert-a-node-at-the-tail-of-a-linked-list", "Insert a Node at the Tail of a Linked List", "Easy", "Add a new node at the end of a list.", "Walk until the node whose `next` is empty, then attach the new node there. `return` the head.", "The list may be empty. Then the new node is the head."),
    all("reverse-a-linked-list", "Reverse a linked list", "Easy", "Turn the list around by changing where each node points.", "Keep `previous` and `current`. Save the next node before you change `current`'s pointer.", "Return the new head, which was the last node."),
  ],
};
