def rule(student):
    return (-student[1], student[0])

students = [("Ravi", 72), ("Meena", 91), ("Asha", 72), ("Kabir", 85)]

students.sort(key=rule)
for student in students:
    print(student[0], student[1])
