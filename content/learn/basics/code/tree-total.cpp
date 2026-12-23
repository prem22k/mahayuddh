#include <iostream>
using namespace std;

struct Tree {
    int value;
    Tree* left;
    Tree* right;
};

int total(Tree* node) {
    if (node == nullptr) {
        return 0;
    }
    return node->value + total(node->left) + total(node->right);
}

int main() {
    Tree one{1, nullptr, nullptr};
    Tree eight{8, nullptr, nullptr};
    Tree three{3, &one, nullptr};
    Tree top{5, &three, &eight};
    cout << total(&top) << endl;
}
