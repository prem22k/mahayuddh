#include <algorithm>
#include <cassert>
#include <string>
using namespace std;
// ---- code ----
struct Person {
    string name;
    Person* left;   // one child, or nullptr
    Person* right;  // other child, or nullptr
};

int generations(Person* person) {
    if (person == nullptr) {
        return 0;
    }
    int left = generations(person->left);
    int right = generations(person->right);
    return 1 + max(left, right);
}
// ---- checks ----
Person* make(string name, Person* left = nullptr, Person* right = nullptr) {
    return new Person{name, left, right};
}

int main() {
    Person* dev = make("Dev", make("Esha"));
    Person* anil = make("Anil", make("Cyra"), dev);
    Person* bina = make("Bina", nullptr, make("Femi"));
    assert(generations(make("Lata", anil, bina)) == 4);
    assert(generations(bina) == 2);
    assert(generations(make("Bina", nullptr, make("Femi", make("Gita")))) == 3);
    assert(generations(make("Esha")) == 1);
    assert(generations(nullptr) == 0);
    return 0;
}
