#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    unordered_map<string, int> price;
    price["tea"] = 20;
    price["bun"] = 15;
    price["tea"] = 25;

    cout << price["tea"] << endl;
    cout << price.size() << endl;
    if (price.count("cake") == 0) {
        cout << "no cake" << endl;
    }
}
