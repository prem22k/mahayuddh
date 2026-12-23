#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

bool cheaper(pair<string, int> a, pair<string, int> b) {
    return a.second < b.second;
}

int main() {
    vector<pair<string, int>> menu = {{"tea", 20}, {"samosa", 12}, {"juice", 40}};
    menu.push_back({"bun", 15});

    sort(menu.begin(), menu.end(), cheaper);
    for (pair<string, int> item : menu) {
        cout << item.first << " " << item.second << endl;
    }
}
