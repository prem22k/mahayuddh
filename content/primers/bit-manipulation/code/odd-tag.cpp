#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int oddTag(vector<int> tags) {
    int left = 0;  // all switches off
    for (int tag : tags) {
        left = left ^ tag;  // flip the switches where tag has a 1
    }
    return left;
}
// ---- checks ----
int main() {
    assert(oddTag({5, 3, 6, 3, 5}) == 6);
    assert(oddTag({9}) == 9);
    assert(oddTag({2, 2, 7}) == 7);
    assert(oddTag({4, 1, 4, 1}) == 0);
    return 0;
}
