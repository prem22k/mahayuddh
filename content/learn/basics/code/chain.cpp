#include <iostream>
using namespace std;

struct Node {
    int value;
    Node* next;
};

int main() {
    Node a{10, nullptr};
    Node b{20, nullptr};
    Node c{30, nullptr};
    a.next = &b;
    b.next = &c;

    Node* at = &a;
    while (at != nullptr) {
        cout << at->value << endl;
        at = at->next;
    }
}
