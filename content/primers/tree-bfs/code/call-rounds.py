# ---- code ----
class Person:
    def __init__(self, name, calls=()):
        self.name = name
        self.calls = list(calls)  # the people this one phones

def call_rounds(first):
    answer = []
    this_round = [first]
    while this_round:
        names, next_round = [], []
        for person in this_round:
            names.append(person.name)
            next_round.extend(person.calls)
        answer.append(names)
        this_round = next_round
    return answer
# ---- checks ----
uma = Person("Uma", [Person("Xia")])
sana = Person("Sana", [uma, Person("Vik")])
tom = Person("Tom", [Person("Wen")])
assert call_rounds(Person("Rao", [sana, tom])) == [["Rao"], ["Sana", "Tom"], ["Uma", "Vik", "Wen"], ["Xia"]]
assert call_rounds(Person("Rao")) == [["Rao"]]
