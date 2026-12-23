#include <iostream>
using namespace std;

int main() {
    int n = 4729;
    int total = 0;

    while (n > 0) {
        total = total + n % 10;
        n = n / 10;
    }

    cout << total << endl;
}
