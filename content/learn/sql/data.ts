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

/**
 * The college fest, for the which-database lesson. On purpose: Antakshari has
 * one seat left, each form has its own fields, and search_copy has fallen
 * behind events: one old name, one event missing.
 */
export const fest = `
create table events (id integer primary key, name text not null, seats_left integer not null check (seats_left >= 0));
insert into events values
  (1, 'Antakshari',    1),
  (2, 'Rangoli',       12),
  (3, 'Solo singing',  5),
  (4, 'Group singing', 8),
  (5, 'Solo dance',    3),
  (6, 'Box cricket',   2);

create table passes (student_id integer not null references students(id), event_id integer not null references events(id), primary key (student_id, event_id));
insert into passes values (2, 1), (6, 1);

create table forms (id integer primary key, form text not null);
insert into forms values
  (1, '{"name": "Antakshari", "team": 3, "rounds": 4}'),
  (2, '{"name": "Rangoli", "team": 2, "feet": 5}'),
  (3, '{"name": "Solo singing", "team": 1, "minutes": 4}'),
  (4, '{"name": "Group singing", "team": 6, "minutes": 6}'),
  (5, '{"name": "Solo dance", "team": 1, "minutes": 3}'),
  (6, '{"name": "Box cricket", "team": 6, "overs": 5}');

create table event_words (word text not null, event_id integer not null references events(id), primary key (word, event_id));
insert into event_words values
  ('antakshari', 1), ('box', 6), ('cricket', 6), ('dance', 5), ('group', 4),
  ('rangoli', 2), ('singing', 3), ('singing', 4), ('solo', 3), ('solo', 5);

create table search_copy (event_id integer primary key, name text not null);
insert into search_copy values
  (1, 'Antakshari'), (2, 'Rangoli'), (3, 'Solo singing'), (4, 'Group songs'), (6, 'Box cricket');

create table outbox (event_id integer not null references events(id));
`;
