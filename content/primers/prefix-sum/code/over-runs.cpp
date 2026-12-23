#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
vector<int> buildTotals(vector<int> runs) {
    vector<int> totals(runs.size() + 1, 0);  // one extra box
    for (int over = 0; over < (int)runs.size(); over++) {
        totals[over + 1] = totals[over] + runs[over];
    }
    return totals;
}

int runsBetween(vector<int> totals, int first, int last) {
    return totals[last + 1] - totals[first];
}
// ---- checks ----
int main() {
    vector<int> t = buildTotals({6, 4, 11, 2, 8, 5});
    assert((t == vector<int>{0, 6, 10, 21, 23, 31, 36}));
    assert(runsBetween(t, 2, 4) == 21);
    assert(runsBetween(t, 1, 5) == 30);
    assert(runsBetween(t, 0, 0) == 6);
    assert((buildTotals({}) == vector<int>{0}));
    return 0;
}
