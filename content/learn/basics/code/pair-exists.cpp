#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

bool hasPair(vector<int> nums, int target) {
    unordered_set<int> seen;
    for (int x : nums) {
        if (seen.count(target - x)) {
            return true;
        }
        seen.insert(x);
    }
    return false;
}

void report(bool found) {
    if (found) {
        cout << "yes" << endl;
    } else {
        cout << "no" << endl;
    }
}

int main() {
    report(hasPair({8, 5, 1, 9}, 10));
    report(hasPair({5}, 10));
}
