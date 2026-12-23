#include <cassert>
#include <unordered_set>
#include <vector>
using namespace std;
// ---- code ----
bool hasRepeat(vector<int> tickets) {
    unordered_set<int> seen;           // an empty bag
    for (int ticket : tickets) {
        if (seen.count(ticket) > 0) {  // met it before?
            return true;
        }
        seen.insert(ticket);           // remember it
    }
    return false;
}
// ---- checks ----
int main() {
    assert(hasRepeat({31, 58, 12, 77, 58, 40}));
    assert(!hasRepeat({31, 58, 12}));
    assert(!hasRepeat({}));
    assert(!hasRepeat({7}));
    assert(hasRepeat({-1, -1}));
    return 0;
}
