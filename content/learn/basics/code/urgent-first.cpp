#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>
using namespace std;

bool later(pair<string, int> a, pair<string, int> b) {
    if (a.second != b.second) {
        return a.second < b.second;
    }
    return a.first > b.first;
}

int main() {
    priority_queue<pair<string, int>, vector<pair<string, int>>, decltype(&later)> line(later);
    line.push({"Ravi", 2});
    line.push({"Meena", 5});
    line.push({"Asha", 2});

    while (!line.empty()) {
        cout << line.top().first << endl;
        line.pop();
    }
}
