#include <iostream>
#include <string>
#include <vector>
using namespace std;

int largest(vector<int> v) {
    int best = v[0];
    for (int x : v) {
        if (x > best) {
            best = x;
        }
    }
    return best;
}

string check(int got, int want) {
    if (got == want) {
        return "PASS";
    }
    return "FAIL";
}

int main() {
    cout << check(largest({3, 9, 2}), 9) << endl;
    cout << check(largest({7}), 7) << endl;
    cout << check(largest({-8, -3, -5}), -3) << endl;
}
