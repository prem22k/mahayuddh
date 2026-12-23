#include <iostream>
using namespace std;

int digitTotal(int n) {
    if (n == 0) {
        return 0;
    }
    return n % 10 + digitTotal(n / 10);
}

int main() {
    cout << digitTotal(4729) << endl;
}
