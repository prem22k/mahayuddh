#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> scores = {41, 18, 77, 18, 56};

    sort(scores.begin(), scores.end());
    for (int score : scores) {
        cout << score << " ";
    }
    cout << endl;

    sort(scores.rbegin(), scores.rend());
    for (int score : scores) {
        cout << score << " ";
    }
    cout << endl;
}
