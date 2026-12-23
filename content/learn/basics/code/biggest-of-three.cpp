#include <iostream>
using namespace std;

int bigger(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}

int biggest(int a, int b, int c) {
    return bigger(bigger(a, b), c);
}

int main() {
    cout << biggest(12, 45, 30) << endl;
}
