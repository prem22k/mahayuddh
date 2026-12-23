#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> runs;
    runs.push_back(12);
    runs.push_back(7);
    runs.push_back(25);
    runs.push_back(3);
    runs.pop_back();
    runs.insert(runs.begin(), 9);

    cout << runs.size() << endl;
    for (int score : runs) {
        cout << score << endl;
    }
}
