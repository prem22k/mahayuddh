#include <iostream>
using namespace std;

int main() {
    int seats[3][4] = {{1, 0, 0, 1}, {0, 0, 1, 0}, {1, 1, 0, 0}};
    int empty = 0;

    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            if (seats[r][c] == 0) {
                empty = empty + 1;
            }
        }
    }

    cout << empty << endl;
}
