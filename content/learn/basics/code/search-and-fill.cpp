#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 2, 8, 2, 9};
    sort(v.begin(), v.end());
    v.erase(unique(v.begin(), v.end()), v.end());

    for (int x : v) {
        cout << x << " ";
    }
    cout << endl;
    cout << lower_bound(v.begin(), v.end(), 8) - v.begin() << endl;

    vector<int> tally(4, 0);
    cout << tally.size() << " " << tally[3] << endl;
}
