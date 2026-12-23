#include <cassert>
#include <functional>
#include <queue>
#include <vector>
using namespace std;
// ---- code ----
vector<int> topScores(const vector<int>& scores, int k) {
    priority_queue<int, vector<int>, greater<int>> board;
    for (int score : scores) {
        board.push(score);
        if ((int)board.size() > k) board.pop();
    }
    vector<int> result(board.size());
    for (int i = (int)result.size() - 1; i >= 0; i--) {
        result[i] = board.top();
        board.pop();
    }
    return result;
}
// ---- checks ----
int main() {
    assert((topScores({40, 70, 20, 90, 50, 80}, 3) == vector<int>{90, 80, 70}));
    assert((topScores({5, 5, 1}, 2) == vector<int>{5, 5}));
    assert((topScores({7}, 3) == vector<int>{7}));
    return 0;
}
