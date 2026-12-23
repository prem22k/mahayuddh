#include <iostream>
#include <map>
#include <string>
#include <utility>
using namespace std;

int main() {
    map<int, string> booked;
    booked[1400] = "Ravi";
    booked[900] = "Asha";
    booked[1130] = "Meena";

    for (pair<int, string> entry : booked) {
        cout << entry.first << " " << entry.second << endl;
    }
    auto next = booked.lower_bound(1000);
    cout << "next: " << next->second << endl;
}
