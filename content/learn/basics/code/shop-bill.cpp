#include <iostream>
using namespace std;

int cost(int price, int count) {
    return price * count;
}

int main() {
    int tea = cost(20, 3);
    int buns = cost(15, 2);
    cout << tea + buns << endl;
}
