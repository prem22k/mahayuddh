#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string word = "stack";
    stack<char> letters;
    for (char letter : word) {
        letters.push(letter);
    }

    string out = "";
    while (!letters.empty()) {
        out = out + letters.top();
        letters.pop();
    }
    cout << out << endl;
}
