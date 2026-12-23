#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
vector<int> findPair(vector<int> prices, int target) {
    int left = 0;                  // the cheapest
    int right = (int)prices.size() - 1;   // the costliest
    while (left < right) {
        int total = prices[left] + prices[right];
        if (total == target) {
            return {prices[left], prices[right]};
        }
        if (total < target) left++;   // need more
        else right--;                 // need less
    }
    return {};
}
// ---- checks ----
int main() {
    assert((findPair({1, 3, 4, 6, 8, 11}, 10) == vector<int>{4, 6}));
    assert((findPair({2, 5, 7, 9}, 14) == vector<int>{5, 9}));
    assert(findPair({2, 5, 7, 9}, 100).empty());
    assert(findPair({5}, 10).empty());
    assert(findPair({}, 0).empty());
    return 0;
}
