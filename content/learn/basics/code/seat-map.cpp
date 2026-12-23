#include <iostream>
#include <string>
using namespace std;

int main() {
    int seats[3][4] = {{1, 0, 0, 1}, {0, 0, 1, 0}, {1, 1, 0, 0}};

    for (int r = 0; r < 3; r++) {
        string line = "";
        for (int c = 0; c < 4; c++) {
            if (seats[r][c] == 1) {
                line = line + "X";
            } else {
                line = line + ".";
            }
        }
        cout << line << endl;
    }
}
