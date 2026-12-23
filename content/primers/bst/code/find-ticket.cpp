#include <cassert>
#include <initializer_list>
// ---- code ----
struct Node {
    int value;    // the ticket number
    Node* left;   // smaller numbers
    Node* right;  // bigger numbers
};

bool hasTicket(Node* node, int number) {
    while (node != nullptr) {
        if (number == node->value) {
            return true;
        }
        if (number < node->value) {
            node = node->left;
        } else {
            node = node->right;
        }
    }
    return false;
}
// ---- checks ----
Node* make(int v, Node* l = nullptr, Node* r = nullptr) { return new Node{v, l, r}; }

int main() {
    Node* root = make(50, make(30, make(20), make(40)), make(70, make(60), make(80)));
    for (int n : {50, 30, 70, 20, 40, 60, 80}) assert(hasTicket(root, n));
    for (int n : {45, 10, 90, 65}) assert(!hasTicket(root, n));
    assert(!hasTicket(nullptr, 1));
    return 0;
}
