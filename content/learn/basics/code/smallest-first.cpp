#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    priority_queue<int, vector<int>, greater<int>> small;
    priority_queue<int> big;
    int times[] = {30, 12, 45, 20};

    for (int time : times) {
        small.push(time);
        big.push(time);
    }

    cout << small.top() << " " << big.top() << endl;
    small.pop();
    big.pop();
    cout << small.top() << " " << big.top() << endl;
}
