/**
 * The tables every SQL lesson uses: a college canteen. Kept small enough to
 * check an answer by eye. On purpose: Meera has no city, Zoya has never
 * ordered, nobody has ordered a brownie, and two students share a city.
 */
export const setup = `
create table students (id integer primary key, name text not null, city text, year integer not null);
insert into students values
  (1, 'Asha',   'Pune',      1),
  (2, 'Ravi',   'Hyderabad', 2),
  (3, 'Meera',  null,        1),
  (4, 'Kabir',  'Pune',      3),
  (5, 'Zoya',   'Lucknow',   2),
  (6, 'Arjun',  'Hyderabad', 3),
  (7, 'Divya',  'Chennai',   2),
  (8, 'Imran',  'Hyderabad', 1);

create table items (id integer primary key, name text not null, kind text not null, price integer not null);
insert into items values
  (1, 'Tea',      'drink', 10),
  (2, 'Coffee',   'drink', 20),
  (3, 'Samosa',   'snack', 15),
  (4, 'Dosa',     'meal',  50),
  (5, 'Thali',    'meal',  80),
  (6, 'Brownie',  'snack', 40);

create table orders (id integer primary key, student_id integer not null references students(id), item_id integer not null references items(id), quantity integer not null, ordered_on text not null);
insert into orders values
  (1,  1, 1, 2, '2026-08-03'),
  (2,  2, 4, 1, '2026-08-03'),
  (3,  1, 3, 1, '2026-08-03'),
  (4,  4, 5, 1, '2026-08-04'),
  (5,  3, 1, 1, '2026-08-04'),
  (6,  6, 2, 3, '2026-08-04'),
  (7,  2, 3, 4, '2026-08-05'),
  (8,  8, 1, 1, '2026-08-05'),
  (9,  4, 2, 1, '2026-08-06'),
  (10, 7, 4, 2, '2026-08-06'),
  (11, 1, 5, 1, '2026-08-07'),
  (12, 6, 1, 2, '2026-08-07');
`;
