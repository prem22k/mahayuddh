#include <cassert>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;
// ---- code ----
string leader(map<string, string>& above, string name) {
    while (above[name] != name) name = above[name];
    return name;
}

int countCircles(vector<string> names,
                 vector<pair<string, string>> friendships) {
    map<string, string> above;
    for (string name : names) above[name] = name;
    int circles = names.size();
    for (auto [a, b] : friendships) {
        string first = leader(above, a), second = leader(above, b);
        if (first != second) {
            above[second] = first;  // one leader follows the other
            circles--;
        }
    }
    return circles;
}
// ---- checks ----
int main() {
    vector<string> names = {"Asha", "Ben", "Chen", "Dev", "Esha", "Farid"};
    vector<pair<string, string>> pairs = {{"Asha", "Ben"}, {"Chen", "Dev"}, {"Ben", "Dev"}, {"Esha", "Farid"}};
    assert(countCircles(names, {}) == 6);
    assert(countCircles(names, pairs) == 2);
    pairs.push_back({"Asha", "Chen"});
    assert(countCircles(names, pairs) == 2);
    pairs.push_back({"Dev", "Farid"});
    assert(countCircles(names, pairs) == 1);
    return 0;
}
