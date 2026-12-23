#include <iostream>
#include <set>
using namespace std;

int main() {
    set<int> scores = {41, 18, 77, 56};
    scores.insert(9);
    scores.erase(77);

    cout << *scores.begin() << endl;
    cout << *scores.rbegin() << endl;
}
