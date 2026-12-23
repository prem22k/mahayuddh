#include <cassert>
#include <string>
#include <vector>
using namespace std;
// ---- code ----
struct Person {
    string name;
    vector<Person*> calls;  // the people this one phones
};

vector<vector<string>> callRounds(Person* first) {
    vector<vector<string>> answer;
    vector<Person*> thisRound = {first};
    while (!thisRound.empty()) {
        vector<string> names;
        vector<Person*> nextRound;
        for (Person* person : thisRound) {
            names.push_back(person->name);
            for (Person* other : person->calls) nextRound.push_back(other);
        }
        answer.push_back(names);
        thisRound = nextRound;
    }
    return answer;
}
// ---- checks ----
Person* make(string name, vector<Person*> calls = {}) { return new Person{name, calls}; }

int main() {
    Person* uma = make("Uma", {make("Xia")});
    Person* sana = make("Sana", {uma, make("Vik")});
    Person* tom = make("Tom", {make("Wen")});
    vector<vector<string>> want = {{"Rao"}, {"Sana", "Tom"}, {"Uma", "Vik", "Wen"}, {"Xia"}};
    assert(callRounds(make("Rao", {sana, tom})) == want);
    assert(callRounds(make("Rao")).size() == 1);
    return 0;
}
