#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int countWays(int stairs) {
    vector<int> ways(stairs + 1, 1);
    for (int step = 2; step <= stairs; step++) {
        ways[step] = ways[step - 1] + ways[step - 2];
    }
    return ways[stairs];
}
// ---- checks ----
int main() {
    assert(countWays(6) == 13);
    assert(countWays(2) == 2);
    assert(countWays(1) == 1);
    assert(countWays(0) == 1);
    return 0;
}
