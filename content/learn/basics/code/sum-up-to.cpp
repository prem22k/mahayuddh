#include <iostream>
using namespace std;

int sumUpTo(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total = total + i;
    }
    return total;
}

int main() {
    cout << sumUpTo(5) << endl;
    cout << sumUpTo(10) << endl;
}
