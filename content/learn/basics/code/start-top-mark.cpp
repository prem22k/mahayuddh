#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {62, 91, 78, 85};
    sort(marks.begin(), marks.end());
    cout << "Highest: " << marks.back() << endl;
}
