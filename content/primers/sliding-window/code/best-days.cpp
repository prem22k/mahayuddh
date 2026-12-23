#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int bestTotal(vector<int> sales, int k) {
    // add up the first k days
    int total = 0;
    for (int day = 0; day < k; day++) {
        total = total + sales[day];
    }

    int best = total;

    // slide the window, one day at a time
    int days = sales.size();
    for (int day = k; day < days; day++) {
        total = total + sales[day];      // new day comes in
        total = total - sales[day - k];  // old day goes out
        if (total > best) {
            best = total;
        }
    }

    return best;
}
// ---- checks ----
int main() {
    assert(bestTotal({2, 1, 5, 1, 3, 2}, 3) == 9);
    assert(bestTotal({4, 2, 6, 3}, 3) == 12);
    assert(bestTotal({-5, -2, -9}, 1) == -2);
    assert(bestTotal({7}, 1) == 7);
    return 0;
}
