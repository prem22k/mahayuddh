#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

bool before(pair<string, int> a, pair<string, int> b) {
    if (a.second != b.second) {
        return a.second > b.second;
    }
    return a.first < b.first;
}

int main() {
    vector<pair<string, int>> students = {{"Ravi", 72}, {"Meena", 91}, {"Asha", 72}, {"Kabir", 85}};

    sort(students.begin(), students.end(), before);
    for (pair<string, int> s : students) {
        cout << s.first << " " << s.second << endl;
    }
}
