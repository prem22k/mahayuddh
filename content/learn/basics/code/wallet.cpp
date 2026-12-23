#include <iostream>
using namespace std;

class Wallet {
    int money;

public:
    Wallet(int start) {
        money = start;
    }
    void add(int amount) {
        money = money + amount;
    }
    bool spend(int amount) {
        if (amount > money) {
            return false;
        }
        money = money - amount;
        return true;
    }
    int balance() {
        return money;
    }
};

int main() {
    Wallet mine(100);
    Wallet yours(10);
    mine.add(50);
    mine.spend(30);
    if (!yours.spend(30)) {
        cout << "not enough" << endl;
    }
    cout << mine.balance() << " " << yours.balance() << endl;
}
