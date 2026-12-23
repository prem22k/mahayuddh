#include <iostream>
using namespace std;

int main() {
    int n = 1000000;
    int steps = 0;

    while (n > 1) {
        n = n / 2;
        steps = steps + 1;
    }

    cout << steps << endl;
}
