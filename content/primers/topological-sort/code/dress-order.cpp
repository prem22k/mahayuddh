#include <cassert>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;
// ---- code ----
vector<string> dressOrder(vector<string> clothes,
                          vector<pair<string, string>> rules) {
    map<string, int> waits;
    for (auto [before, after] : rules) waits[after]++;
    vector<string> order;
    for (string item : clothes)
        if (waits[item] == 0) order.push_back(item);
    for (int i = 0; i < (int)order.size(); i++) {
        for (auto [before, after] : rules) {
            if (before == order[i] && --waits[after] == 0)
                order.push_back(after);
        }
    }
    if (order.size() < clothes.size()) return {};
    return order;
}
// ---- checks ----
int main() {
    vector<string> clothes = {"Shirt", "Tie", "Pants", "Belt", "Socks", "Shoes", "Coat"};
    vector<pair<string, string>> rules = {{"Shirt", "Tie"}, {"Shirt", "Belt"}, {"Pants", "Belt"},
        {"Pants", "Shoes"}, {"Socks", "Shoes"}, {"Tie", "Coat"}, {"Belt", "Coat"}};
    vector<string> want = {"Shirt", "Pants", "Socks", "Tie", "Belt", "Shoes", "Coat"};
    assert(dressOrder(clothes, rules) == want);
    assert(dressOrder({"Coat", "Tie"}, {{"Coat", "Tie"}, {"Tie", "Coat"}}).empty());
    assert(dressOrder({"Hat"}, {}).size() == 1);
    return 0;
}
