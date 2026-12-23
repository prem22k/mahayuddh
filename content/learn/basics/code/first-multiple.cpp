#include <iostream>
using namespace std;

int main() {
    int number = 50;

    while (true) {
        if (number % 7 == 0) {
            break;
        }
        number = number + 1;
    }

    cout << number << endl;
}
