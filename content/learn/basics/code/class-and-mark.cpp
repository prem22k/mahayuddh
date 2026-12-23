#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

bool before(pair<int, int> a, pair<int, int> b) {
    if (a.first != b.first) {
        return a.first < b.first;
    }
    return a.second > b.second;
}

int main() {
    vector<pair<int, int>> students = {{9, 60}, {8, 75}, {9, 88}, {8, 91}};

    sort(students.begin(), students.end(), before);
    for (pair<int, int> s : students) {
        cout << s.first << " " << s.second << endl;
    }
}
