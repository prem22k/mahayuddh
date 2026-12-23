#include <iostream>
using namespace std;

int main() {
    int money = 0;
    int weeks = 0;

    while (money < 500) {
        money = money + 150;
        weeks = weeks + 1;
    }

    cout << weeks << " " << money << endl;
}
