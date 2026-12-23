#include <iostream>
using namespace std;

int main() {
    int sweets = 17;
    int friends = 5;

    int each = sweets / friends;
    int left = sweets % friends;

    cout << each << " " << left << endl;
}
