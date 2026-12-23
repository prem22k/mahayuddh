#include <iostream>
using namespace std;

int main() {
    int runs[] = {12, 7, 25, 3, 18};
    int n = 5;

    runs[1] = 9;

    cout << runs[0] << " " << runs[1] << " " << runs[n - 1] << endl;
}
