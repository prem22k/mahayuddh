import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Checking or repairing the letters inside text, and solving long stories as a line of small named steps.",
  signs: [
    "It describes what a valid email, code or address looks like.",
    "It asks to change capital letters or to join many values into one cell.",
    "The statement is long, with several rules and a fixed output order.",
    "It compares each person's earlier rows with their later rows.",
  ],
  same: [
    "Write down the output columns and their order first.",
    "Turn each rule into one step, with a name in WITH when it needs its own query.",
    "Run each step before adding the next.",
    "Try the exact limits: ties, capital letters, nothing found.",
  ],
  decide: [
    { name: "Start rows", ask: "What is one row at the start, and which rows can I drop right away?" },
    { name: "Work out", ask: "What must be worked out for each row or group?" },
    { name: "Keep and order", ask: "Which results stay, and how are they sorted?" },
  ],
  questions: {
    "fix-names-in-a-table": {
      about: "Rewrite each name with a capital first letter and the rest small. List by user id.",
      spot: "The rule is about positions inside the text: first letter, then everything after.",
      picks: ["Every user.", "The first letter in capitals, joined to the rest in small letters.", "All users, by user id."],
      extra: "`SUBSTR(name, 1, 1)` is the first letter and `SUBSTR(name, 2)` is everything from the second. `UPPER` and `LOWER` change case. Join the pieces with `||` here and in PostgreSQL, or `CONCAT` in MySQL.",
    },
    "find-users-with-valid-e-mails": {
      about: "Keep users whose mail has a valid front part followed by exactly `@leetcode.com`. Return all their columns.",
      spot: "A rule about which characters are allowed, and where.",
      picks: ["Every user.", "Whether the whole mail fits the rule.", "Only those that fit, in any order."],
      extra: "Use a regular expression, built in pieces. Start of text `^`. One letter `[A-Za-z]`. Then any number of allowed characters `[A-Za-z0-9_.-]*`, with the `-` last. Then `@leetcode[.]com` and the end `$`. MySQL: `REGEXP_LIKE(mail, pattern, 'c')`, so capitals must match. PostgreSQL: `mail ~ pattern`. The advanced lesson on tests with several parts explains each sign.",
    },
    "find-valid-emails": {
      about: "Keep emails with one @, a front part of letters, digits or underscores, a domain name of letters only, ending in .com.",
      spot: "Every part of the address has its own list of allowed characters.",
      picks: ["Every user.", "Whether the email fits the shape from start to end.", "Those that fit, by user id."],
      extra: "Build a regular expression in pieces. `^` start. `[A-Za-z0-9_]+` one or more front characters. `@`. `[A-Za-z]+` one or more letters for the domain. `[.]com` a real dot and com. `$` end. Neither list holds @, so a second @ fails by itself. MySQL: `email REGEXP pattern`. PostgreSQL: `email ~ pattern`. The advanced lesson on tests with several parts explains each sign.",
    },
    "find-products-with-valid-serial-numbers": {
      about: "Find products whose description contains a serial number: capital SN, exactly four digits, a hyphen, exactly four digits. It may sit anywhere in the text. List by product id.",
      spot: "A fixed shape that can sit anywhere inside longer text.",
      picks: ["Every product.", "Whether the shape appears, with no letter or digit stuck to either end.", "Matching products, all columns, by product id."],
      extra: "The middle is `SN[0-9]{4}-[0-9]{4}`. Alone, it also accepts five digits at the end. So require before it the start or another kind of character: `(^|[^A-Za-z0-9])`. After it, require the same or the end: `([^A-Za-z0-9]|$)`. No `^...$` around the whole text. Capitals must match: `REGEXP_LIKE(description, pattern, 'c')` in MySQL, `description ~ pattern` in PostgreSQL.",
    },
    "group-sold-products-by-the-date": {
      about: "For each sale date, show how many different products were sold and their names, joined by commas in A to Z order.",
      spot: "Many rows of text must become one cell per date.",
      picks: ["Sales rows, with repeats of the same date and product removed.", "Per date: the count, and the names joined in order.", "One row per date, by date."],
      extra: "First step: `SELECT DISTINCT` date and product, so `COUNT(*)` per date counts different products. Then join the names of each group into one cell, in order: `group_concat(product, ',' ORDER BY product)` in newer SQLite, `GROUP_CONCAT(product ORDER BY product SEPARATOR ',')` in MySQL, `STRING_AGG(product, ',' ORDER BY product)` in PostgreSQL.",
    },
    "dna-pattern-recognition": {
      about: "For each DNA sample, add four columns of 1 or 0: starts with ATG; ends with TAA, TAG or TGA; contains ATAT; contains GGG. Keep every sample, by sample id.",
      spot: "Four separate yes or no tests on the same text.",
      picks: ["Every sample.", "One column for each test, named `has_start`, `has_stop`, `has_atat` and `has_ggg`.", "All samples, with their original columns, by sample id."],
      extra: "`LIKE 'ATG%'` tests the start, `LIKE '%TAA'` the end, `LIKE '%ATAT%'` anywhere. Join the three endings with OR. Wrap each test in `CASE WHEN ... THEN 1 ELSE 0 END`, which works in every database. \"At least 3 G in a row\" is the same as containing GGG.",
    },
    "analyze-subscription-conversion": {
      about: "For users who had a free trial and later paid, show their average daily minutes in the trial and in the paid period.",
      spot: "Two averages from the same rows, split by activity type, for only some users.",
      picks: ["Activity rows, one per user per day.", "Per user, one average over trial rows and one over paid rows.", "Users with both kinds of row, both averages to 2 decimals, by user id."],
      extra: "`AVG(CASE WHEN activity_type = 'free_trial' THEN activity_duration END)` averages only trial rows: CASE gives NULL for others, and AVG skips NULL. Do the same for `'paid'`. A user with no row of one kind gets NULL there, so keep groups in HAVING where both averages `IS NOT NULL`. Wrap each shown average in `ROUND(..., 2)`.",
    },
    "find-product-recommendation-pairs": {
      about: "Find pairs of products bought by at least 3 of the same customers, with both categories and the customer count.",
      spot: "Pairs of rows from one table that share a customer.",
      picks: ["One row per user and product.", "Join the table with itself on the user, then count users per pair and join the categories.", "Pairs with 3 or more, largest count first, then by the two product ids."],
      extra: "A **self join** reads one table twice under two names, `a` and `b`. Match them on the user, and ask for `a.product_id < b.product_id`. Then no product pairs with itself and each pair appears once. Group by the two ids and count. For categories, join ProductInfo twice too, once for each id, under two names. Group by both categories as well.",
    },
    "seasonal-sales-analysis": {
      about: "For each season, find the category that sold the most units. A tie goes to higher revenue (quantity times price), then the name first in A to Z order. Show both totals, by season.",
      spot: "A winner inside each group, where the group is worked out from the date.",
      picks: ["Sales joined to products for the category.", "Each row's season from its month, then total quantity and revenue per season and category.", "The first category per season, listed by season name."],
      extra: "A CASE turns the month into Winter (12, 1, 2), Spring (3 to 5), Summer (6 to 8) or Fall (9 to 11). All years count together. Month: `MONTH(sale_date)` in MySQL, `EXTRACT(MONTH FROM sale_date)` in PostgreSQL. After totalling, use `ROW_NUMBER()` per season, ordered by quantity high first, revenue high first, then category. Keep number 1.",
    },
    "find-consistently-improving-employees": {
      about: "Find employees with at least 3 reviews whose last 3 ratings rise every time. Report how much they rose.",
      spot: "\"Last 3\" per employee, then a comparison between neighbouring reviews.",
      picks: ["Reviews, numbered from newest for each employee; keep numbers 1 to 3.", "For each kept review the rating before it, and the rise from oldest to newest.", "Those with 3 kept rows and 2 rises, biggest rise first, then by name."],
      extra: "Number with `ROW_NUMBER()`, newest date first, and keep 1 to 3. In the next step, over only those rows, `LAG(rating)` ordered by date oldest first gives the earlier rating. Count rows where rating is above it: `SUM(CASE ...)` must be 2, and `COUNT(*)` 3. When all rise, the rise is MAX rating minus MIN. Equal ratings are not a rise.",
    },
    "find-covid-recovery-patients": {
      about: "Find patients who tested positive and later tested negative, and the days from the first positive to the first negative after it.",
      spot: "Events in a required order, with a time between them.",
      picks: ["Test rows for each patient.", "First positive date, then the earliest negative dated after it.", "Patients who have both, shortest recovery first, then by name."],
      extra: "Step one: each patient's earliest `Positive` date, using MIN. Step two: join the tests to it, keep `Negative` rows dated later, and take the MIN date again. A negative before the first positive then never counts. Days between: `DATEDIFF(later, earlier)` in MySQL, `later - earlier` in PostgreSQL, `julianday(later) - julianday(earlier)` here. Join patients for name and age.",
    },
    "find-drivers-with-improved-fuel-efficiency": {
      about: "Fuel efficiency is distance divided by fuel. Find drivers whose average for July to December beats their average for January to June.",
      spot: "One person's rows split into two periods and compared.",
      picks: ["Trips, each with its own efficiency.", "Per driver, the average of the trip efficiencies in each half.", "Drivers where the second is larger, by the gain from high to low, then name."],
      extra: "Average the per trip divisions. Total distance over total fuel gives a different number. `AVG(CASE WHEN month is 1 to 6 THEN efficiency END)` is the first half, and 7 to 12 the second. Month: `MONTH(trip_date)` in MySQL, `EXTRACT(MONTH FROM trip_date)` in PostgreSQL. A driver missing a half has NULL there and fails the comparison. Round to 2 places only in the output.",
    },
    "find-overbooked-employees": {
      about: "A week is meeting heavy when an employee's meetings total more than 20 hours. Find employees with at least 2 such weeks.",
      spot: "Two levels of grouping: hours per week, then weeks per person.",
      picks: ["Meetings, each tagged with the Monday of its week.", "Sum hours per employee and week, keep sums over 20, then count weeks per employee.", "Counts of 2 or more, most weeks first, then by name."],
      extra: "Weeks run Monday to Sunday. Find the Monday with `date(d, 'weekday 0', '-6 days')` here, `DATE_SUB(d, INTERVAL WEEKDAY(d) DAY)` in MySQL, or `date_trunc('week', d)` in PostgreSQL. A date keeps different years apart, where a week number alone would not.",
    },
    "first-letter-capitalization-ii": {
      about: "A word is text between spaces. A word not starting with a letter stays as it is. In letter groups joined by hyphens, capitalize each group. Other words: first letter capital, other letters small. Keep spaces.",
      spot: "The rule for a letter depends on its place and on what its whole word looks like.",
      picks: ["One text per row.", "At each word's start, note its kind. Then change each character by that kind.", "Every row: `content_id`, `original_text`, `converted_text`."],
      extra: "Walk letter by letter as in the advanced WITH lesson. A word's first character is always put through `UPPER`. There, also note the word, `SUBSTRING_INDEX(SUBSTR(text, place), ' ', 1)` in MySQL, and carry its kind: keep, if it starts with no letter; hyphen, if it matches `^[A-Za-z]+(-[A-Za-z]+)+$`; else plain. Later characters: keep copies them; hyphen capitalizes after `-`; the rest become small.",
    },
    "find-invalid-ip-addresses": {
      about: "Count how often each invalid IPv4 address appears in the logs. Valid means four numbers, 0 to 255, without leading zeros.",
      spot: "A shape rule with a number range, then a count per value.",
      picks: ["Log rows.", "Whether the address fits the valid shape; keep those that do not.", "One row per bad address with `invalid_count`, highest count first, then address in descending order."],
      extra: "Describe a valid address, then use NOT. One number is `(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])`: 250 to 255, 200 to 249, 100 to 199, or 0 to 99 without a leading zero. `|` means or. The address is `^`, that group, then `([.]` the group again `){3}`, then `$`. MySQL: `ip NOT REGEXP pattern`. PostgreSQL: `ip !~ pattern`.",
    },
    "analyze-organization-hierarchy": {
      about: "For each employee show their level (boss is 1), the number of people below them at any depth, and the total salary of them and those people.",
      spot: "Managers have managers, to an unknown depth.",
      picks: ["The employee table, linked through manager id.", "Levels from the boss downwards, and a list pairing each person with everyone under them.", "Every employee, by level, then budget high to low, then name."],
      extra: "Use `WITH RECURSIVE`, shown in the advanced WITH lesson. Levels step: start with the person with no manager, add reports at level plus 1. Pairs step `(boss_id, member_id)`: start with everyone paired with themselves; add the reports of each member, keeping boss_id. Join pairs to employees on member_id and group by boss_id: team size is `COUNT(*) - 1`, budget is `SUM(salary)`. Join levels.",
    },
    "find-category-recommendation-pairs": {
      about: "Find pairs of categories bought by at least 3 of the same customers.",
      spot: "Like product pairs, but what gets paired is the category.",
      picks: ["One row per user and category, with repeats removed.", "Join that list with itself on the user and count users per pair.", "Pairs with 3 or more, largest count first, then the two category names."],
      extra: "Remove repeats with DISTINCT before pairing. A user with two books and one kitchen item must count once for that pair. Ask for the first category to come before the second in A to Z order.",
    },
  },
};
