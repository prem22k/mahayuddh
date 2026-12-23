#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    string votes[] = {"tea", "coffee", "tea", "lassi", "tea", "coffee"};
    unordered_map<string, int> count;

    for (string drink : votes) {
        count[drink] = count[drink] + 1;
    }

    cout << "tea " << count["tea"] << endl;
    cout << "coffee " << count["coffee"] << endl;
    cout << "lassi " << count["lassi"] << endl;
}
