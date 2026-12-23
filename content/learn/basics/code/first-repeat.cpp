#include <iostream>
#include <unordered_set>
using namespace std;

int main() {
    int tokens[] = {4, 9, 2, 9, 4};
    unordered_set<int> seen;

    for (int token : tokens) {
        if (seen.count(token) == 1) {
            cout << token << endl;
            break;
        }
        seen.insert(token);
    }
}
