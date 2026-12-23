#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    string votes[] = {"coffee", "tea", "lassi", "tea", "coffee", "tea"};
    unordered_map<string, int> count;
    string winner = "";

    for (string drink : votes) {
        count[drink]++;
        if (count[drink] > count[winner]) {
            winner = drink;
        }
    }

    cout << winner << " " << count[winner] << endl;
}
