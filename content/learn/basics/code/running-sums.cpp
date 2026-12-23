#include <iostream>
#include <vector>
using namespace std;

class NumArray {
    vector<int> upTo;

public:
    NumArray(vector<int>& nums) {
        upTo.push_back(0);
        for (int n : nums) {
            upTo.push_back(upTo.back() + n);
        }
    }
    int sumRange(int left, int right) {
        return upTo[right + 1] - upTo[left];
    }
};

int main() {
    vector<int> nums = {3, 1, 4, 1, 5};
    NumArray a(nums);
    cout << a.sumRange(0, 2) << endl;
    cout << a.sumRange(1, 4) << endl;
}
