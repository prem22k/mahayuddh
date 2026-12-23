#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int countRoutes(int rows, int cols) {
    vector<vector<int>> table(rows, vector<int>(cols, 1));
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            table[r][c] = table[r - 1][c] + table[r][c - 1];
        }
    }
    return table[rows - 1][cols - 1];
}
// ---- checks ----
int main() {
    assert(countRoutes(3, 4) == 10);
    assert(countRoutes(1, 5) == 1);
    assert(countRoutes(10, 10) == 48620);
    return 0;
}
