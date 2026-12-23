#include <algorithm>
#include <cassert>
#include <map>
#include <string>
#include <vector>
using namespace std;
// ---- code ----
int quickestTrip(map<string, map<string, int>>& roads,
                 string start, string goal) {
    int never = 1000000;  // stands for "no way found yet"
    map<string, int> best;
    vector<string> waiting;
    for (auto& entry : roads) {
        best[entry.first] = never;
        waiting.push_back(entry.first);
    }
    best[start] = 0;
    while (!waiting.empty()) {
        int pick = 0;  // smallest time so far
        for (int i = 1; i < (int)waiting.size(); i++)
            if (best[waiting[i]] < best[waiting[pick]]) pick = i;
        string place = waiting[pick];
        waiting.erase(waiting.begin() + pick);
        for (auto [other, minutes] : roads[place])
            best[other] = min(best[other], best[place] + minutes);
    }
    return best[goal] < never ? best[goal] : -1;
}
// ---- checks ----
int main() {
    map<string, map<string, int>> roads = {
        {"Home", {{"Park", 2}, {"Shop", 7}, {"School", 15}}},
        {"Park", {{"Home", 2}, {"Shop", 3}, {"Lake", 8}}},
        {"Shop", {{"Home", 7}, {"Park", 3}, {"School", 4}}},
        {"Lake", {{"Park", 8}, {"School", 1}}},
        {"School", {{"Home", 15}, {"Shop", 4}, {"Lake", 1}}},
        {"Island", {}},
    };
    assert(quickestTrip(roads, "Home", "School") == 9);
    assert(quickestTrip(roads, "Home", "Lake") == 10);
    assert(quickestTrip(roads, "Home", "Home") == 0);
    assert(quickestTrip(roads, "Home", "Island") == -1);
    return 0;
}
