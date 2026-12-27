class Solution {
    vector<vector<int>> result;

    void build(vector<int>& nums, int start) {
        if (start == (int) nums.size()) {
            result.push_back(nums);
            return;
        }
        for (int i = start; i < (int) nums.size(); i++) {
            swap(nums[start], nums[i]);
            build(nums, start + 1);
            swap(nums[start], nums[i]);
        }
    }

public:
    vector<vector<int>> permute(vector<int>& nums) {
        build(nums, 0);
        return result;
    }
};
