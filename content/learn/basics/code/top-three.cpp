#include <iostream>
#include <queue>
using namespace std;

int main() {
    int scores[] = {41, 18, 77, 25, 56};
    priority_queue<int> heap;

    for (int score : scores) {
        heap.push(score);
    }

    for (int i = 0; i < 3; i++) {
        cout << heap.top() << endl;
        heap.pop();
    }
}
