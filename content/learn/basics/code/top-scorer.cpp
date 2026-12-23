#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    vector<pair<string, int>> team = {{"Asha", 34}, {"Ravi", 71}, {"Meena", 58}};
    pair<string, int> best = team[0];

    for (pair<string, int> player : team) {
        if (player.second > best.second) {
            best = player;
        }
    }

    cout << best.first << " " << best.second << endl;
}
