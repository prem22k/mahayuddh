#include <cassert>
#include <map>
#include <string>
#include <vector>
using namespace std;
// ---- code ----
int fewestRides(map<string, vector<string>>& roads,
                string start, string goal) {
    map<string, int> rides = {{start, 0}};
    vector<string> waiting = {start};
    for (int i = 0; i < (int)waiting.size(); i++) {
        string stop = waiting[i];
        for (string other : roads[stop]) {
            if (rides.count(other) == 0) {
                rides[other] = rides[stop] + 1;
                waiting.push_back(other);
            }
        }
    }
    return rides.count(goal) ? rides[goal] : -1;
}
// ---- checks ----
int main() {
    map<string, vector<string>> roads = {
        {"Home", {"Park", "Mall"}}, {"Park", {"Home", "School"}},
        {"Mall", {"Home", "School", "Bank"}}, {"School", {"Park", "Mall", "Zoo"}},
        {"Bank", {"Mall", "Lake"}}, {"Lake", {"Bank", "Zoo"}},
        {"Zoo", {"School", "Lake"}}, {"Island", {}},
    };
    assert(fewestRides(roads, "Home", "Zoo") == 3);
    assert(fewestRides(roads, "Home", "Home") == 0);
    assert(fewestRides(roads, "Home", "Lake") == 3);
    assert(fewestRides(roads, "Home", "Island") == -1);
    return 0;
}
