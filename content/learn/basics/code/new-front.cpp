#include <iostream>
using namespace std;

struct Node {
    int value;
    Node* next;
};

int main() {
    Node c{30, nullptr};
    Node b{20, &c};
    Node a{10, &b};
    Node front{5, &a};

    int count = 0;
    for (Node* at = &front; at != nullptr; at = at->next) {
        count++;
    }
    cout << front.value << " " << count << endl;
}
