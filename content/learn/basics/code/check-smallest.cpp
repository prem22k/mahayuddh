#include <iostream>
#include <string>
#include <vector>
using namespace std;

int smallest(vector<int> v) {
    int best = v[0];
    for (int x : v) {
        if (x < best) {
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
    cout << check(smallest({3, 9, 2}), 2) << endl;
    cout << check(smallest({7}), 7) << endl;
    cout << check(smallest({-8, -3, -5}), -8) << endl;
}
