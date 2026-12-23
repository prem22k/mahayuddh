#include <iostream>
using namespace std;

int main() {
    int runs[] = {12, 7, 25, 3, 18};
    int n = 5;
    int count = 0;

    for (int i = 0; i < n; i++) {
        if (runs[i] > 10) {
            count = count + 1;
        }
    }

    cout << count << endl;
}
