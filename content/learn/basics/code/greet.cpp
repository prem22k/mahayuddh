#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "Asha";
    string greeting = "Hi " + name;

    cout << name.size() << " " << name[0] << endl;
    cout << greeting << endl;

    if (name == "Asha") {
        cout << "same" << endl;
    }
}
