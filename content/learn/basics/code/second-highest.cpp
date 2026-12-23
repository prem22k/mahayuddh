#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> scores = {41, 18, 77, 25, 56};

    sort(scores.rbegin(), scores.rend());

    cout << scores[1] << endl;
}
