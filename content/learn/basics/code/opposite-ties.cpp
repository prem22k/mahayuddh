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
    vector<pair<int, int>> cards = {{6, 4}, {5, 4}, {6, 7}, {2, 3}};

    sort(cards.begin(), cards.end(), before);
    for (pair<int, int> card : cards) {
        cout << card.first << " " << card.second << endl;
    }
}
