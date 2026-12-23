#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3, 4, 5};
    int left = 0;
    int right = 4;

    while (left < right) {
        swap(v[left], v[right]);
        left++;
        right--;
    }

    for (int x : v) {
        cout << x << " ";
    }
    cout << endl;
}
