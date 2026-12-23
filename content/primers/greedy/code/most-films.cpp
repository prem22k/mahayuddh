#include <algorithm>
#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
int mostFilms(vector<vector<int>> films) {
    sort(films.begin(), films.end(),
         [](const vector<int>& a, const vector<int>& b) { return a[1] < b[1]; });
    int seen = 0;
    int freeAt = 0;
    for (auto film : films) {
        int start = film[0], end = film[1];
        if (start >= freeAt) {
            seen = seen + 1;
            freeAt = end;
        }
    }
    return seen;
}
// ---- checks ----
int main() {
    assert(mostFilms({{1, 8}, {2, 4}, {5, 7}, {7, 8}, {4, 6}}) == 3);
    assert(mostFilms({{1, 2}, {2, 3}}) == 2);
    assert(mostFilms({}) == 0);
    return 0;
}
