#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    unordered_map<string, int> price;
    price["tea"] = 20;
    price["bun"] = 15;
    string order[] = {"tea", "bun", "tea"};
    int total = 0;

    for (string item : order) {
        total = total + price[item];
    }

    cout << total << endl;
}
