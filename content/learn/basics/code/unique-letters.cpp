#include <iostream>
#include <string>
#include <unordered_set>
using namespace std;

int main() {
    string word = "banana";
    unordered_set<char> letters;

    for (char letter : word) {
        letters.insert(letter);
    }

    cout << letters.size() << endl;
}
