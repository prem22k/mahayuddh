#include <iostream>
using namespace std;

int main() {
    int age = 8;

    if (age < 5) {
        cout << "free" << endl;
    } else if (age < 12) {
        cout << "half" << endl;
    } else {
        cout << "full" << endl;
    }
}
