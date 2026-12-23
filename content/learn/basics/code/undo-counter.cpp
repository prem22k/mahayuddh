#include <iostream>
#include <vector>
using namespace std;

class Counter {
    int total = 0;
    vector<int> past;

public:
    void press(int amount) {
        total += amount;
        past.push_back(amount);
    }
    void undo() {
        total -= past.back();
        past.pop_back();
    }
    int value() {
        return total;
    }
};

int main() {
    Counter c;
    c.press(5);
    c.press(3);
    c.press(10);
    cout << c.value() << endl;
    c.undo();
    c.undo();
    cout << c.value() << endl;
}
