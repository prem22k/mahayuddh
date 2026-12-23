#include <iostream>
#include <vector>
using namespace std;

int main() {
    int marks[] = {62, 28, 90, 31, 45};
    vector<int> passed;

    for (int i = 0; i < 5; i++) {
        if (marks[i] >= 35) {
            passed.push_back(marks[i]);
        }
    }

    cout << passed.size() << endl;
    for (int mark : passed) {
        cout << mark << endl;
    }
}
