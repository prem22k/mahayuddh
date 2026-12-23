#include <iostream>
using namespace std;

int oneLoop(int n) {
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps = steps + 1;
    }
    return steps;
}

int twoLoops(int n) {
    int steps = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            steps = steps + 1;
        }
    }
    return steps;
}

int main() {
    int sizes[] = {10, 100, 1000};
    for (int k = 0; k < 3; k++) {
        int n = sizes[k];
        cout << n << " " << oneLoop(n) << " " << twoLoops(n) << endl;
    }
}
