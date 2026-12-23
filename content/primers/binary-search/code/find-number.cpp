#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int findNumber(vector<int> numbers, int wanted) {
    int low = 0;
    int high = (int)numbers.size() - 1;
    while (low <= high) {
        int mid = (low + high) / 2;      // the middle box
        if (numbers[mid] == wanted) {
            return mid;
        }
        if (numbers[mid] < wanted) low = mid + 1;  // look right
        else high = mid - 1;                       // look left
    }
    return -1;                           // not here
}
// ---- checks ----
int main() {
    vector<int> a = {3, 8, 12, 19, 23, 31, 42, 55, 67, 70, 84};
    assert(findNumber(a, 42) == 6);
    for (int i = 0; i < (int)a.size(); i++) assert(findNumber(a, a[i]) == i);
    assert(findNumber(a, 50) == -1);
    assert(findNumber(a, 1) == -1);
    assert(findNumber(a, 99) == -1);
    assert(findNumber({}, 5) == -1);
    return 0;
}
