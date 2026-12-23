#include <iostream>
#include <string>
using namespace std;

int main() {
    string word = "education";
    int count = 0;

    int n = word.size();

    for (int i = 0; i < n; i++) {
        char c = word[i];
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            count = count + 1;
        }
    }

    cout << count << endl;
}
