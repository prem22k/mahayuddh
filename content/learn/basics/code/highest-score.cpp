#include <iostream>
using namespace std;

int main() {
    int runs[] = {12, 7, 25, 3, 18};
    int n = 5;
    int best = runs[0];

    for (int i = 1; i < n; i++) {
        if (runs[i] > best) {
            best = runs[i];
        }
    }

    cout << best << endl;
}
