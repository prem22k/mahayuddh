#include <iostream>
using namespace std;

int quickSum(int n) {
    return n * (n + 1) / 2;
}

int main() {
    cout << quickSum(100) << endl;
    cout << quickSum(10000) << endl;
}
