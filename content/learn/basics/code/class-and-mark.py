def rule(student):
    year, mark = student
    return (year, -mark)

students = [(9, 60), (8, 75), (9, 88), (8, 91)]

students.sort(key=rule)
for year, mark in students:
    print(year, mark)
