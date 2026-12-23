#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
vector<vector<int>> busyTimes(vector<vector<int>> bookings) {
    sort(bookings.begin(), bookings.end());
    vector<vector<int>> blocks;
    for (auto booking : bookings) {
        int start = booking[0], end = booking[1];
        if (!blocks.empty() && start <= blocks.back()[1]) {
            blocks.back()[1] = max(blocks.back()[1], end);
        } else {
            blocks.push_back({start, end});
        }
    }
    return blocks;
}
// ---- checks ----
int main() {
    using VV = vector<vector<int>>;
    assert((busyTimes({{5, 6}, {1, 3}, {6, 7}, {2, 4}}) == VV{{1, 4}, {5, 7}}));
    assert((busyTimes({{1, 10}, {2, 3}}) == VV{{1, 10}}));
    assert((busyTimes({}) == VV{}));
    return 0;
}
