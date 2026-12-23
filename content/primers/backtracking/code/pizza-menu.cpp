#include <cassert>
#include <string>
#include <vector>
using namespace std;
// ---- code ----
void pizzaMenu(vector<string>& toppings, int start,
               vector<string>& plate, vector<vector<string>>& menu) {
    menu.push_back(plate);  // this saves a copy
    for (int i = start; i < (int)toppings.size(); i++) {
        plate.push_back(toppings[i]);  // put one on
        pizzaMenu(toppings, i + 1, plate, menu);
        plate.pop_back();              // take it off again
    }
}
// ---- checks ----
int main() {
    vector<string> toppings = {"corn", "onion", "paneer"}, plate;
    vector<vector<string>> menu;
    pizzaMenu(toppings, 0, plate, menu);
    vector<vector<string>> want = {{}, {"corn"}, {"corn", "onion"}, {"corn", "onion", "paneer"}, {"corn", "paneer"}, {"onion"}, {"onion", "paneer"}, {"paneer"}};
    assert(menu == want);
    assert(plate.empty());
    return 0;
}
