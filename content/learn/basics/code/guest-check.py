inside = set()
inside.add("Asha")
inside.add("Ravi")
inside.add("Asha")

print(len(inside))
if "Ravi" in inside:
    print("Ravi is in")
inside.remove("Ravi")
print(len(inside))
