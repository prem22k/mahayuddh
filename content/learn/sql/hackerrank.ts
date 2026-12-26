import type { QuestionGuide } from "../../primers/types.ts";

/**
 * All 58 questions of HackerRank's SQL track, by the SQL practice group that
 * teaches them, easiest first. Titles, links and levels read from HackerRank on
 * 2026-12-26. It has no public API for solves, so people mark these themselves.
 * Hints are written for MySQL 8, which HackerRank runs.
 */
export interface HackerRankQuestion {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  guide: QuestionGuide;
}

const ROUND = "`ROUND(value, 2)` rounds to 2 places. `TRUNCATE(value, 2)` cuts the rest off without rounding. Read which one the question wants, and how many places.";
const VOWELS = "`LEFT(city, 1)` is the first letter and `RIGHT(city, 1)` is the last one. Test a letter against a list: `IN ('a', 'e', 'i', 'o', 'u')`. MySQL treats capital and small letters as equal here.";
const NUMBERS = "`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20)` starts with the row 1, then keeps adding a row that is one bigger, and stops at 20.";

export const HACKERRANK_SQL: Record<string, HackerRankQuestion[]> = {
  "reading-one-table": [
    {
      slug: "select-all-sql",
      title: "Select All",
      difficulty: "Easy",
      guide: {
        about: "Show the whole CITY table: every row and every column.",
        spot: "One table, and nothing is left out.",
        picks: ["All rows, so no `WHERE`.", "All of them. `*` means every column.", "Neither is needed."],
      },
    },
    {
      slug: "select-by-id",
      title: "Select By ID",
      difficulty: "Easy",
      guide: {
        about: "Show every column of the one city whose ID is 1661.",
        spot: "One table, and one fact picks the row.",
        picks: ["The ID equals 1661.", "All of them, with `*`.", "Neither is needed."],
      },
    },
    {
      slug: "japanese-cities-attributes",
      title: "Japanese Cities' Attributes",
      difficulty: "Easy",
      guide: {
        about: "Show every column of every city in Japan. Japan's country code is JPN.",
        spot: "Attributes is another word for columns. One test on each row picks the cities.",
        picks: ["The country code equals `'JPN'`.", "All of them, with `*`.", "Neither is needed."],
        extra: "Text goes in single quotes: `'JPN'`. Without quotes, the database looks for a column called JPN.",
      },
    },
    {
      slug: "japanese-cities-name",
      title: "Japanese Cities' Names",
      difficulty: "Easy",
      guide: {
        about: "Show only the names of the cities in Japan.",
        spot: "The same rows as the question before, with fewer columns.",
        picks: ["The country code equals `'JPN'`.", "The name only.", "Neither is needed."],
      },
    },
    {
      slug: "revising-the-select-query",
      title: "Revising the Select Query I",
      difficulty: "Easy",
      guide: {
        about: "Show every column of the American cities with more than 100000 people. The country code is USA.",
        spot: "Two facts about one row, and both must be true.",
        picks: ["The country code is `'USA'` and the population is more than 100000.", "All of them, with `*`.", "Neither is needed."],
      },
    },
    {
      slug: "revising-the-select-query-2",
      title: "Revising the Select Query II",
      difficulty: "Easy",
      guide: {
        about: "Show the names of the American cities with more than 120000 people.",
        spot: "Two tests joined by AND, then one column.",
        picks: ["The country code is `'USA'` and the population is more than 120000.", "The name only.", "Neither is needed."],
      },
    },
    {
      slug: "weather-observation-station-1",
      title: "Weather Observation Station 1",
      difficulty: "Easy",
      guide: {
        about: "For every weather station, show its city and its state.",
        spot: "One table, two of its columns.",
        picks: ["All rows.", "City, then state.", "Neither is needed."],
      },
    },
    {
      slug: "name-of-employees",
      title: "Employee Names",
      difficulty: "Easy",
      guide: {
        about: "List the names of all employees from A to Z.",
        spot: "Every row, and an order is asked for.",
        picks: ["All rows.", "The name only.", "Sorted by name."],
      },
    },
    {
      slug: "salary-of-employees",
      title: "Employee Salaries",
      difficulty: "Easy",
      guide: {
        about: "List the names of employees who earn more than a given salary and have worked fewer than a given number of months, by employee id.",
        spot: "Two limits on the same row, and an order by a column that isn't shown.",
        picks: ["The salary is above its limit and the months are below theirs.", "The name only.", "Sorted by employee id, smallest first."],
        extra: "You may sort by a column that you don't show. `ORDER BY employee_id` works even when only the name is after SELECT.",
      },
    },
    {
      slug: "weather-observation-station-3",
      title: "Weather Observation Station 3",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose station has an even ID. Show each city once.",
        spot: "A test on the ID of each row, and the word duplicates.",
        picks: ["The ID is even.", "The city only.", "No repeats, so `DISTINCT`. Any order."],
        extra: "`id % 2` is the remainder after dividing by 2. For an even number it is 0.",
      },
    },
    {
      slug: "weather-observation-station-6",
      title: "Weather Observation Station 6",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name starts with a vowel: a, e, i, o or u. Show each once.",
        spot: "A test on the first letter of a text.",
        picks: ["The first letter is a vowel.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: VOWELS,
      },
    },
    {
      slug: "weather-observation-station-7",
      title: "Weather Observation Station 7",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name ends with a vowel. Show each once.",
        spot: "The same test as before, on the last letter.",
        picks: ["The last letter is a vowel.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: VOWELS,
      },
    },
    {
      slug: "weather-observation-station-8",
      title: "Weather Observation Station 8",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name both starts and ends with a vowel. Show each once.",
        spot: "\"Both\" means two tests joined by AND.",
        picks: ["The first letter is a vowel and the last letter is a vowel.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: VOWELS,
      },
    },
    {
      slug: "weather-observation-station-9",
      title: "Weather Observation Station 9",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name does not start with a vowel. Show each once.",
        spot: "\"Do not\" turns the test around.",
        picks: ["The first letter is not a vowel, so `NOT IN`.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: VOWELS,
      },
    },
    {
      slug: "weather-observation-station-10",
      title: "Weather Observation Station 10",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name does not end with a vowel. Show each once.",
        spot: "The turned-around test, on the last letter.",
        picks: ["The last letter is not a vowel, so `NOT IN`.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: VOWELS,
      },
    },
    {
      slug: "weather-observation-station-11",
      title: "Weather Observation Station 11",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name does not start with a vowel, or does not end with one. Show each once.",
        spot: "\"Either\" means passing one of the two tests is enough.",
        picks: ["The first letter is not a vowel, or the last letter is not a vowel.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: "With OR, only a city that fails both tests is left out. That is a city with a vowel at both ends.",
      },
    },
    {
      slug: "weather-observation-station-12",
      title: "Weather Observation Station 12",
      difficulty: "Easy",
      guide: {
        about: "List the cities whose name does not start with a vowel and does not end with one. Show each once.",
        spot: "\"And\" means both tests must pass.",
        picks: ["The first letter is not a vowel, and the last letter is not a vowel.", "The city only.", "No repeats, so `DISTINCT`."],
        extra: "Compare it with the question before. There, OR kept a city that passed one test. Here, AND keeps only cities that pass both, so the list is shorter.",
      },
    },
    {
      slug: "more-than-75-marks",
      title: "Higher Than 75 Marks",
      difficulty: "Easy",
      guide: {
        about: "List the names of students with more than 75 marks. Sort them by the last three letters of the name, then by ID.",
        spot: "A simple test on each row. The new part is the order.",
        picks: ["The marks are more than 75.", "The name only.", "Sorted by the last three letters, then by ID for names that tie."],
        extra: "ORDER BY can sort by a worked-out value: `ORDER BY RIGHT(name, 3), id`. The second one is used only when the first is equal.",
      },
    },
    {
      slug: "weather-observation-station-5",
      title: "Weather Observation Station 5",
      difficulty: "Easy",
      guide: {
        about: "Find the city with the shortest name and the city with the longest name, and show each with its length. If several tie, take the first from A to Z.",
        spot: "\"Shortest\" and \"longest\" are the first row of a sorted list.",
        picks: ["One row at a time, so write two queries.", "The city, and `LENGTH(city)`.", "Sorted by length, then by city. `LIMIT 1` keeps the first row."],
        extra: "For the longest, sort the length from big to small with `DESC`, but keep the city from A to Z. HackerRank accepts two queries, one after the other, with a semicolon after each.",
      },
    },
    {
      slug: "what-type-of-triangle",
      title: "Type of Triangle",
      difficulty: "Easy",
      guide: {
        about: "Each row holds three side lengths. Label it Equilateral, Isosceles, Scalene or Not A Triangle.",
        spot: "A label worked out from the columns of one row, so CASE.",
        picks: ["All rows.", "One label, made with `CASE`.", "Neither is needed."],
        extra: "CASE stops at the first test that passes, so the order matters. First test for Not A Triangle: two sides added together are not longer than the third. Then all three equal, then any two equal. Whatever is left is Scalene.",
      },
    },
  ],
  "summing-up": [
    {
      slug: "revising-aggregations-the-count-function",
      title: "Revising Aggregations - The Count Function",
      difficulty: "Easy",
      guide: {
        about: "Count the cities whose population is above a given number.",
        spot: "\"Count\", and one number as the answer.",
        picks: ["The whole table, so there is no `GROUP BY`.", "Cities at or below the limit.", "Count the rows with `COUNT(*)`.", "Nothing to keep or sort. The answer is one row."],
      },
    },
    {
      slug: "revising-aggregations-sum",
      title: "Revising Aggregations - The Sum Function",
      difficulty: "Easy",
      guide: {
        about: "Add up the populations of the cities in the district California.",
        spot: "\"Total\" means SUM.",
        picks: ["The whole district, so there is no `GROUP BY`.", "Cities in other districts.", "The sum of the population.", "Nothing. The answer is one row."],
      },
    },
    {
      slug: "revising-aggregations-the-average-function",
      title: "Revising Aggregations - Averages",
      difficulty: "Easy",
      guide: {
        about: "Find the average population of the cities in the district California.",
        spot: "The same rows as the question before, with AVG in place of SUM.",
        picks: ["The whole district.", "Cities in other districts.", "The average of the population.", "Nothing. The answer is one row."],
      },
    },
    {
      slug: "japan-population",
      title: "Japan Population",
      difficulty: "Easy",
      guide: {
        about: "Add up the populations of all the cities in Japan. The country code is JPN.",
        spot: "\"Sum of\" one column, for some of the rows.",
        picks: ["The whole country.", "Cities whose code is not `'JPN'`.", "The sum of the population.", "Nothing. The answer is one row."],
      },
    },
    {
      slug: "average-population",
      title: "Average Population",
      difficulty: "Easy",
      guide: {
        about: "Find the average population of all cities, rounded down to a whole number.",
        spot: "One average for the whole table, then a change to the result.",
        picks: ["The whole table.", "None.", "The average, rounded down.", "Nothing. The answer is one row."],
        extra: "`FLOOR(value)` goes down to the whole number below. `ROUND` would go up from .5, which is not what is asked.",
      },
    },
    {
      slug: "population-density-difference",
      title: "Population Density Difference",
      difficulty: "Easy",
      guide: {
        about: "Find how far apart the biggest and the smallest city populations are.",
        spot: "\"Maximum\" and \"minimum\" of the same column.",
        picks: ["The whole table.", "None.", "The largest population minus the smallest.", "Nothing. The answer is one row."],
        extra: "You can do sums with the results: `MAX(population) - MIN(population)` in one SELECT.",
      },
    },
    {
      slug: "weather-observation-station-4",
      title: "Weather Observation Station 4",
      difficulty: "Easy",
      guide: {
        about: "Count all the city entries, count the different city names, and show the first number minus the second.",
        spot: "\"Distinct entries\" means count each name once.",
        picks: ["The whole table.", "None.", "Two counts: all cities, and different cities.", "Nothing. The answer is one row."],
        extra: "`COUNT(DISTINCT city)` counts each name once, however often it appears.",
      },
    },
    {
      slug: "weather-observation-station-2",
      title: "Weather Observation Station 2",
      difficulty: "Easy",
      guide: {
        about: "Add up all the northern latitudes, add up all the western longitudes, and show both rounded.",
        spot: "Two totals over the whole table.",
        picks: ["The whole table.", "None.", "The sum of `LAT_N` and the sum of `LONG_W`, each rounded.", "Nothing. The answer is one row with two columns."],
        extra: ROUND,
      },
    },
    {
      slug: "weather-observation-station-13",
      title: "Weather Observation Station 13",
      difficulty: "Easy",
      guide: {
        about: "Add up the northern latitudes that lie between two given limits, and cut the answer to a few decimal places.",
        spot: "A sum over only the rows inside a range.",
        picks: ["The whole table.", "Rows at or outside the two limits.", "The sum of `LAT_N`, cut short.", "Nothing. The answer is one row."],
        extra: ROUND,
      },
    },
    {
      slug: "weather-observation-station-14",
      title: "Weather Observation Station 14",
      difficulty: "Easy",
      guide: {
        about: "Find the largest northern latitude that is still below a given limit, and cut it to a few decimal places.",
        spot: "\"Greatest\" of the rows that pass a test.",
        picks: ["The whole table.", "Rows at or above the limit.", "The largest `LAT_N`, cut short.", "Nothing. The answer is one row."],
        extra: ROUND,
      },
    },
    {
      slug: "weather-observation-station-16",
      title: "Weather Observation Station 16",
      difficulty: "Easy",
      guide: {
        about: "Find the smallest northern latitude that is still above a given limit, and round it.",
        spot: "\"Smallest\" of the rows that pass a test.",
        picks: ["The whole table.", "Rows at or below the limit.", "The smallest `LAT_N`, rounded.", "Nothing. The answer is one row."],
        extra: ROUND,
      },
    },
    {
      slug: "the-blunder",
      title: "The Blunder",
      difficulty: "Easy",
      guide: {
        about: "Someone worked out the average salary with a broken 0 key, so every zero was missing. Show the real average minus the wrong one, rounded up.",
        spot: "Two averages of the same column, one of them changed first.",
        picks: ["The whole table.", "None.", "The average salary, and the average of the salary with its zeros removed.", "Nothing. The answer is one row."],
        extra: "`REPLACE(salary, '0', '')` takes out every 0, so 1420 becomes 142. MySQL reads the result as a number again inside AVG. `CEIL(value)` rounds up to the next whole number.",
      },
    },
    {
      slug: "earnings-of-employees",
      title: "Top Earners",
      difficulty: "Easy",
      guide: {
        about: "Earnings are months times salary. Show the highest earnings, and how many employees earned exactly that much.",
        spot: "People with equal earnings are counted together, so earnings make the groups.",
        picks: ["Each different amount of earnings.", "None.", "Count the employees with that amount.", "Sort by earnings, highest first, and keep one row."],
        extra: "You can group by a worked-out value: `GROUP BY months * salary`. `LIMIT 1` keeps only the first row after sorting.",
      },
    },
    {
      slug: "the-pads",
      title: "The PADS",
      difficulty: "Medium",
      guide: {
        about: "Write two queries. First, each name with the first letter of the job in brackets, from A to Z. Then one sentence for each job saying how many people do it.",
        spot: "\"Number of occurrences of each occupation\" is one count for each job.",
        picks: ["First query: each person. Second query: each occupation.", "None.", "Second query: count the people.", "Sort the second by the count, smallest first, then by occupation."],
        extra: "`CONCAT` glues texts together: `CONCAT(name, '(', LEFT(occupation, 1), ')')`. Use it for the sentence too, with `LOWER(occupation)` for small letters. Copy the wording exactly, with the s and the full stop.",
      },
    },
    {
      slug: "weather-observation-station-18",
      title: "Weather Observation Station 18",
      difficulty: "Medium",
      guide: {
        about: "Take the smallest and largest latitude, and the smallest and largest longitude. Add the gap between the latitudes to the gap between the longitudes, and round it.",
        spot: "Four facts about the whole table, then a sum. The Manhattan distance is the distance along streets: across, then up.",
        picks: ["The whole table.", "None.", "MAX minus MIN of `LAT_N`, plus MAX minus MIN of `LONG_W`.", "Nothing. The answer is one row."],
        extra: ROUND,
      },
    },
    {
      slug: "weather-observation-station-19",
      title: "Weather Observation Station 19",
      difficulty: "Medium",
      guide: {
        about: "Use the same four numbers as the question before, but find the straight-line distance between the two corners.",
        spot: "Euclidean distance means a straight line, so it needs squares and a square root.",
        picks: ["The whole table.", "None.", "The two gaps, squared, added together, then the square root.", "Nothing. The answer is one row."],
        extra: "`POWER(x, 2)` is x times x, and `SQRT(x)` is the square root. With gaps of 3 and 4 the distance is `SQRT(9 + 16)`, which is 5. Round at the very end.",
      },
    },
  ],
  "joining-tables": [
    {
      slug: "african-cities",
      title: "African Cities",
      difficulty: "Easy",
      guide: {
        about: "List the names of all cities in Africa. The city table has a country code, and the country table knows the continent.",
        spot: "The name is in one table and the test is on the other.",
        picks: ["CITY and COUNTRY.", "Only matches are needed. A match is the city's country code equal to the country's code.", "Keep the rows where the continent is `'Africa'`."],
        extra: "Both tables have a column called name. Say which one you mean: `CITY.name`.",
      },
    },
    {
      slug: "asian-population",
      title: "Population Census",
      difficulty: "Easy",
      guide: {
        about: "Add up the populations of all the cities in Asia.",
        spot: "The population is in one table and the continent is in the other.",
        picks: ["CITY and COUNTRY.", "Only matches are needed. A match is the same country code.", "Keep Asia, then add up the city populations."],
        extra: "Both tables have a population column. You need the cities' one: `SUM(CITY.population)`.",
      },
    },
    {
      slug: "average-population-of-each-continent",
      title: "Average Population of Each Continent",
      difficulty: "Easy",
      guide: {
        about: "For each continent, show the average population of its cities, rounded down.",
        spot: "\"Respective\" means one answer for each continent, and the continent is in the other table.",
        picks: ["COUNTRY and CITY.", "Only matches are needed. A match is the same country code.", "Group by continent and average the city population, rounded down with `FLOOR`."],
      },
    },
    {
      slug: "placements",
      title: "Placements",
      difficulty: "Medium",
      guide: {
        about: "Each student has one best friend, and everyone has a salary offer. List the students whose friend got a higher offer, in order of the friend's offer.",
        spot: "Two salaries must be compared in one row, and both come from the same table.",
        picks: ["Students, Friends, and Packages twice: one copy for the student and one for the friend.", "Only matches are needed. Match one copy on the student's id and the other on the friend's id.", "Keep rows where the friend's salary is higher, and sort by it."],
        extra: "Give each copy its own short name, such as `mine` and `theirs`. Then `theirs.salary > mine.salary` is clear.",
      },
    },
    {
      slug: "the-report",
      title: "The Report",
      difficulty: "Medium",
      guide: {
        about: "Each grade covers a range of marks. Show every student's name, grade and mark, with NULL as the name when the grade is below 8. Best grades first.",
        spot: "The grade is in another table, and the two share no equal column.",
        picks: ["Students and Grades.", "Every student falls in one grade. A match is a mark between the grade's lowest and highest mark.", "Hide names below grade 8, then sort by grade from high to low, then name, then mark."],
        extra: "A join can use any test: `ON marks BETWEEN min_mark AND max_mark`. All hidden names are NULL, so they tie, and the mark then decides their order. Sort by the shown name, not the real one.",
      },
    },
    {
      slug: "full-score",
      title: "Top Competitors",
      difficulty: "Medium",
      guide: {
        about: "Find the hackers who got the full score in more than one challenge. Those with the most full scores come first, then the smaller id.",
        spot: "The score someone got and the full score are three tables apart.",
        picks: [
          "Submissions, Challenges, Difficulty and Hackers.",
          "Only matches are needed. Go from the submission to its challenge, to that challenge's level, and to the hacker who submitted.",
          "Keep submissions that equal the full score, group by hacker, and keep counts above 1.",
        ],
        extra: "Challenges also has a `hacker_id`: the person who made the challenge. You want the one from Submissions. A test on a count goes in HAVING, because the count exists only after grouping.",
      },
    },
    {
      slug: "the-company",
      title: "New Companies",
      difficulty: "Medium",
      guide: {
        about: "For each company, show its code, its founder, and how many lead managers, senior managers, managers and employees it has.",
        spot: "Each kind of staff has its own table, and every table holds the company code.",
        picks: ["Company and the four staff tables.", "Keep all companies. A match is the same `company_code`.", "Group by company code and founder, and count the different codes of each kind."],
        extra: "The tables hold repeated rows, and joining four of them repeats rows again. `COUNT(DISTINCT manager_code)` counts each code once, so the repeats do no harm.",
      },
    },
  ],
  "queries-inside-queries": [
    {
      slug: "weather-observation-station-15",
      title: "Weather Observation Station 15",
      difficulty: "Easy",
      guide: {
        about: "Among stations with a northern latitude below a given limit, find the one furthest north and show its western longitude, rounded.",
        spot: "You must know the largest latitude before you can pick its row.",
        picks: ["The largest latitude below the limit.", "Compare each row's latitude with that one value.", "Put the limit inside the inner query. Outside it, the largest latitude of all would be found first, and no row would be left."],
      },
    },
    {
      slug: "weather-observation-station-17",
      title: "Weather Observation Station 17",
      difficulty: "Easy",
      guide: {
        about: "Among stations with a northern latitude above a given limit, find the one with the smallest latitude and show its western longitude, rounded.",
        spot: "The row is picked by one column, and the answer is another column.",
        picks: ["The smallest latitude above the limit.", "Compare each row's latitude with that one value.", "`MIN(LAT_N)` next to `LONG_W` in one query does not give the longitude of that row. Find the row first."],
      },
    },
    {
      slug: "binary-search-tree-1",
      title: "Binary Tree Nodes",
      difficulty: "Medium",
      guide: {
        about: "Each row has a node N and its parent P. Label every node Root, Inner or Leaf, in order of N.",
        spot: "Whether a node has children is answered by looking at everyone's parent.",
        picks: ["The list of nodes that appear as a parent.", "A CASE: no parent is Root, else in the list is Inner, else Leaf.", "Use IN, not NOT IN. The root's parent is NULL, and one NULL in the list breaks NOT IN."],
      },
    },
    {
      slug: "contest-leaderboard",
      title: "Contest Leaderboard",
      difficulty: "Medium",
      guide: {
        about: "A hacker may try a challenge many times, and only the best try counts. Add up each hacker's best scores, highest total first, leaving out totals of 0.",
        spot: "A sum of maximums: the maximums must be ready before the sum.",
        picks: ["The best score for each hacker and challenge.", "Read it like a table, join the hacker's name, and add up for each hacker.", "The sum needs its own grouping, by hacker only. A total of 0 is dropped with HAVING. On a tie, the smaller id is first."],
      },
    },
    {
      slug: "harry-potter-and-wands",
      title: "Ollivander's Inventory",
      difficulty: "Medium",
      guide: {
        about: "For wands that are not evil, find the cheapest one for each age and power. Show id, age, coins and power, with the highest power first, then the highest age.",
        spot: "\"Minimum for each\", but the id of that cheapest wand is wanted too.",
        picks: ["The lowest price for each age and power, among wands that are not evil.", "Join it back to the wands on age, power and price.", "Leave out evil wands both inside and outside. The age is in the other table, and it has one code each."],
        extra: "There is a shorter way: `ROW_NUMBER() OVER (PARTITION BY age, power ORDER BY coins_needed)` numbers the wands of each kind from cheapest up. Keep number 1.",
      },
    },
    {
      slug: "challenges",
      title: "Challenges",
      difficulty: "Medium",
      guide: {
        about: "Count the challenges each student made. If several students share a count, leave them all out, unless that count is the highest. Most challenges first, then id.",
        spot: "A student's row can be judged only after everyone's counts are known.",
        picks: ["Each student's count, then the highest count, and how many students share each count.", "Keep a row if its count equals the highest, or if nobody else has that count.", "Students who tie on the highest count all stay."],
        extra: "Put the counts in a WITH step named `made`, so you can use it three times. `COUNT(*) OVER (PARTITION BY total)` tells every row how many students share its total.",
      },
    },
  ],
  "interview-level": [
    {
      slug: "draw-the-triangle-1",
      title: "Draw The Triangle 1",
      difficulty: "Easy",
      guide: {
        about: "Print 20 rows of stars. The first row has 20 stars and each next row has one fewer.",
        spot: "Rows that no table holds, so you must make them.",
        picks: ["One line of stars.", "A list of the numbers from 1 to 20.", "None of these. `REPEAT('* ', i)` writes a star and a space i times.", "Sort the numbers from 20 down to 1."],
        extra: NUMBERS,
      },
    },
    {
      slug: "draw-the-triangle-2",
      title: "Draw The Triangle 2",
      difficulty: "Easy",
      guide: {
        about: "Print 20 rows of stars. The first row has 1 star and each next row has one more.",
        spot: "The same made-up rows, in the other order.",
        picks: ["One line of stars.", "A list of the numbers from 1 to 20.", "None of these. `REPEAT('* ', i)` writes a star and a space i times.", "Sort the numbers from 1 up to 20."],
        extra: NUMBERS,
      },
    },
    {
      slug: "weather-observation-station-20",
      title: "Weather Observation Station 20",
      difficulty: "Medium",
      guide: {
        about: "Find the median of the northern latitudes: the value in the middle when all are sorted. Round it.",
        spot: "\"Middle\" is a place in a sorted list, so rows need numbers.",
        picks: ["The whole table, as one number.", "Nothing.", "ROW_NUMBER in order of latitude, next to a count of all rows.", "With an odd number of rows there is one middle row. With an even number, average the two middle ones."],
        extra: "`COUNT(*) OVER ()` puts the number of rows, n, on every row. The middle rows are number `FLOOR((n + 1) / 2)` and number `CEIL((n + 1) / 2)`. When n is odd these are the same row, so averaging them is always right.",
      },
    },
    {
      slug: "occupations",
      title: "Occupations",
      difficulty: "Medium",
      guide: {
        about: "Turn a list of names and jobs into four columns: Doctor, Professor, Singer and Actor. Under each, list its names from A to Z, with NULL when the names run out.",
        spot: "Values of one column must become columns.",
        picks: ["The first name of every job, then the second name of every job, and so on.", "Number the names inside each job, from A to Z.", "ROW_NUMBER for each job. Then group by that number.", "A job with fewer names shows NULL, which happens by itself."],
        extra: "In each group there is at most one doctor. `MAX(CASE WHEN occupation = 'Doctor' THEN name END)` picks that name, and gives NULL if there is none. Write one of these for each job.",
      },
    },
    {
      slug: "symmetric-pairs",
      title: "Symmetric Pairs",
      difficulty: "Medium",
      guide: {
        about: "Two rows are partners if one is (X, Y) and the other is (Y, X). List each such pair once, with X not bigger than Y, in order of X.",
        spot: "Each row must be compared with the other rows of its own table.",
        picks: ["One pair, smaller number first.", "Join the table with itself: the first X equals the second Y, and the first Y equals the second X.", "None of these. Group by X and Y and count the matches.", "A row like (20, 20) matches itself."],
        extra: "Keep a group if X is less than Y, or if it has more than one match. A single (20, 20) matches only itself, so its count is 1 and it goes. Two of them give more than one match, so the pair stays.",
      },
    },
    {
      slug: "sql-projects",
      title: "SQL Project Planning",
      difficulty: "Medium",
      guide: {
        about: "Every task lasts one day. Tasks on days in a row belong to one project. Show each project's start and end, shortest project first, then by start date.",
        spot: "\"Consecutive\" dates make one group.",
        picks: ["One project: a run of days with no gap.", "Number the tasks by start date.", "ROW_NUMBER. Then the date minus its row number names the run.", "A project of one task is fine. Its start and end come from the same row."],
        extra: "In a run, the date and the row number both go up by 1, so taking one from the other gives the same day all along: `DATE_SUB(start_date, INTERVAL rn DAY)`. Group by it, then take the first start and the last end. `DATEDIFF(end, start)` is the length.",
      },
    },
    {
      slug: "print-prime-numbers",
      title: "Print Prime Numbers",
      difficulty: "Medium",
      guide: {
        about: "Print all prime numbers up to a given limit on one line, with & between them. A prime can be divided only by 1 and itself.",
        spot: "No table to read, and all rows end up in one text.",
        picks: ["One line holding every prime.", "A list of the numbers from 2 up to the limit.", "None of these. Keep a number if no smaller number from 2 up divides it.", "Start at 2, because 1 is not a prime."],
        extra: "Make the list with `WITH RECURSIVE`. Test with `NOT EXISTS`: look in the same list for a smaller number d where `n % d = 0`. Then `GROUP_CONCAT(n ORDER BY n SEPARATOR '&')` glues the rows into one line.",
      },
    },
    {
      slug: "interviews",
      title: "Interviews",
      difficulty: "Hard",
      guide: {
        about: "A contest has colleges, a college has challenges, and each challenge has views and submissions. Add up all four numbers for each contest, and drop contests where they are all 0.",
        spot: "Two tables of numbers hang on the same challenge, and each may hold several rows for it.",
        picks: ["One contest.", "Add up views for each challenge in one step and submissions in another. Then join contest, college, challenge and both steps.", "None of these. SUM for each contest, once every challenge has one row.", "Some challenges have no views or no submissions, so use LEFT JOIN."],
        extra: "Joining both number tables directly pairs 2 rows of views with 3 rows of submissions, which makes 6 rows and counts everything too often. Adding up first avoids it. Wrap each total in `COALESCE(..., 0)` to show 0 where nothing matched.",
      },
    },
    {
      slug: "15-days-of-learning-sql",
      title: "15 Days of Learning SQL",
      difficulty: "Hard",
      guide: {
        about: "For each day of a contest, show how many hackers have submitted on every day so far, and who submitted most that day. On a tie, take the smaller id.",
        spot: "Two separate questions about each day, joined at the end.",
        picks: ["One day.", "One row for each hacker and day, with that day's number of submissions.", "ROW_NUMBER twice: for each hacker by date, and for each day by submissions.", "One missed day puts a hacker out for good. A tie goes to the smaller id."],
        extra: "Number each hacker's days from the first. If that number equals the day of the contest, no day was missed. On day 3, someone with only 2 days has number 2, so they are not counted. Count those rows for each day, then join the day's top submitter.",
      },
    },
  ],
};
