#include <cassert>
#include <string>
using namespace std;
// ---- code ----
string typedText(string keys) {
    string stack = "";
    for (char key : keys) {
        if (key != '#') {
            stack.push_back(key);   // put it on top
        } else if (!stack.empty()) {
            stack.pop_back();       // take the top off
        }
    }
    return stack;
}
// ---- checks ----
int main() {
    assert(typedText("cax#t#r") == "car");
    assert(typedText("##a") == "a");
    assert(typedText("ab##") == "");
    assert(typedText("") == "");
    return 0;
}
