#include <iostream>
#include <utility>
using namespace std;

pair<int, int> ends(int a, int b, int c) {
    int small = a;
    int big = a;
    if (b < small) small = b;
    if (c < small) small = c;
    if (b > big) big = b;
    if (c > big) big = c;
    return {small, big};
}

int main() {
    pair<int, int> result = ends(30, 12, 45);
    cout << result.first << " " << result.second << endl;
}
