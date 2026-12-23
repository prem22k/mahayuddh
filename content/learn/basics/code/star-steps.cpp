#include <iostream>
#include <string>
using namespace std;

int main() {
    for (int r = 1; r <= 4; r++) {
        string line = "";
        for (int c = 0; c < r; c++) {
            line = line + "*";
        }
        cout << line << endl;
    }
}
