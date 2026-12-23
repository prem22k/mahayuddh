#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> twoSum(vector<int> nums, int target) {
    unordered_map<int, int> seen;
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        int need = target - nums[i];
        if (seen.count(need)) {
            return {seen[need], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> a = twoSum({4, 11, 7, 2}, 9);
    cout << a[0] << " " << a[1] << endl;
    vector<int> b = twoSum({3, 3}, 6);
    cout << b[0] << " " << b[1] << endl;
}
