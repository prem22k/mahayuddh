#include <cassert>
#include <map>
#include <string>
using namespace std;
// ---- code ----
struct Node {
    map<char, Node*> next;  // letter -> the node below it
};

void add(Node* root, string name) {
    Node* node = root;
    for (char letter : name) {
        if (!node->next.count(letter)) node->next[letter] = new Node();
        node = node->next[letter];
    }
}

bool startsWith(Node* root, string typed) {
    Node* node = root;
    for (char letter : typed) {
        if (!node->next.count(letter)) return false;
        node = node->next[letter];
    }
    return true;
}
// ---- checks ----
int main() {
    Node* root = new Node();
    for (string n : {string("ram"), string("ravi"), string("rani"), string("sam")}) add(root, n);
    for (string t : {string(""), string("r"), string("ra"), string("rav"), string("ravi"), string("sam")}) assert(startsWith(root, t));
    for (string t : {string("re"), string("x"), string("ravis"), string("am")}) assert(!startsWith(root, t));
    assert(root->next.size() == 2);
    return 0;
}
