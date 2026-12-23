#include <iostream>
#include <queue>
#include <stack>
#include <string>
using namespace std;

int main() {
    stack<string> pages;
    pages.push("home");
    pages.push("shop");
    pages.push("shoe");
    pages.pop();
    cout << pages.top() << endl;

    queue<string> line;
    line.push("Asha");
    line.push("Ravi");
    line.push("Meena");
    line.pop();
    cout << line.front() << endl;
}
