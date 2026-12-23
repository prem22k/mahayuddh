#include <iostream>
#include <string>
#include <unordered_set>
using namespace std;

int main() {
    unordered_set<string> inside;
    inside.insert("Asha");
    inside.insert("Ravi");
    inside.insert("Asha");

    cout << inside.size() << endl;
    if (inside.count("Ravi") == 1) {
        cout << "Ravi is in" << endl;
    }
    inside.erase("Ravi");
    cout << inside.size() << endl;
}
