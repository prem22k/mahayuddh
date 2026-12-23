#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
struct Node {
    int value;   // the number on the card
    Node* next;  // the card that comes after
};

int middleValue(Node* head) {
    Node* slow = head;
    Node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;        // one card
        fast = fast->next->next;  // two cards
    }
    return slow->value;
}
// ---- checks ----
Node* build(const vector<int>& values) {
    Node* head = nullptr;
    for (int i = (int)values.size() - 1; i >= 0; i--) head = new Node{values[i], head};
    return head;
}

int main() {
    assert(middleValue(build({4, 9, 2, 7, 5, 8, 3})) == 7);
    assert(middleValue(build({1, 2, 3, 4, 5, 6})) == 4);
    assert(middleValue(build({1, 2})) == 2);
    assert(middleValue(build({9})) == 9);
    return 0;
}
