#include <algorithm>
#include <iostream>
#include <numeric>
#include <utility>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {5, 2, 8, 2, 9};

    cout << *max_element(v.begin(), v.end()) << endl;
    cout << *min_element(v.begin(), v.end()) << endl;
    cout << accumulate(v.begin(), v.end(), 0) << endl;
    cout << count(v.begin(), v.end(), 2) << endl;
    cout << find(v.begin(), v.end(), 8) - v.begin() << endl;

    reverse(v.begin(), v.end());
    swap(v[0], v[4]);
    for (int x : v) {
        cout << x << " ";
    }
    cout << endl;
}
