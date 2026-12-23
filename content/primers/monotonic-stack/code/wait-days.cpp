#include <cassert>
#include <vector>
using namespace std;
// ---- code ----
vector<int> waitDays(vector<int> temps) {
    vector<int> answers(temps.size(), 0);  // 0 means "never"
    vector<int> waiting;                   // days with no answer yet
    for (int today = 0; today < (int)temps.size(); today++) {
        while (!waiting.empty() && temps[waiting.back()] < temps[today]) {
            int day = waiting.back();      // today is warmer than it
            waiting.pop_back();
            answers[day] = today - day;
        }
        waiting.push_back(today);
    }
    return answers;
}
// ---- checks ----
int main() {
    assert((waitDays({30, 28, 27, 31, 29, 32}) == vector<int>{3, 2, 1, 2, 1, 0}));
    assert((waitDays({20, 20, 21}) == vector<int>{2, 1, 0}));
    assert((waitDays({5, 4, 3}) == vector<int>{0, 0, 0}));
    assert(waitDays({}).empty());
    return 0;
}
