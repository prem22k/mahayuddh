#include <iostream>
#include <queue>
#include <unordered_set>
using namespace std;

int main() {
    int tokens[] = {7, 3, 7, 9, 3};
    unordered_set<int> seen;
    queue<int> line;

    for (int token : tokens) {
        if (seen.count(token) == 0) {
            seen.insert(token);
            line.push(token);
        }
    }

    while (!line.empty()) {
        cout << line.front() << endl;
        line.pop();
    }
}
