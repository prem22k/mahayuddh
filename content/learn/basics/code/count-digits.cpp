#include <iostream>
using namespace std;

int main() {
    int n = 90210;
    int digits = 0;

    while (n > 0) {
        digits = digits + 1;
        n = n / 10;
    }

    cout << digits << endl;
}
