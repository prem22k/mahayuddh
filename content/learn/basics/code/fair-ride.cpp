#include <iostream>
using namespace std;

int main() {
    int height = 130;
    int age = 9;
    bool withAdult = true;

    if (height >= 120 && (age >= 10 || withAdult)) {
        cout << "ride" << endl;
    } else {
        cout << "wait" << endl;
    }

    if (!withAdult) {
        cout << "alone" << endl;
    }
}
