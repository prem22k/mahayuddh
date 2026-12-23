#include <iostream>
#include <set>
using namespace std;

int main() {
    set<int> buses = {930, 815, 1045, 700};

    auto ahead = buses.lower_bound(900);
    cout << *ahead << endl;
    auto behind = buses.upper_bound(900);
    behind--;
    cout << *behind << endl;
    if (buses.lower_bound(1100) == buses.end()) {
        cout << "no bus" << endl;
    }
}
