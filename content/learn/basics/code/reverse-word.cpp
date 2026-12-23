#include <iostream>
#include <string>
using namespace std;

int main() {
    string word = "chai";
    string out = "";

    int n = word.size();

    for (int i = 0; i < n; i++) {
        out = word[i] + out;
    }

    cout << out << endl;
}
