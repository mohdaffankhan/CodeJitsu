class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> counts;
        for (int x : nums) counts[x]++;
        vector<vector<int>> buckets(nums.size() + 1);
        for (auto& [value, c] : counts) buckets[c].push_back(value);
        vector<int> result;
        for (int c = nums.size(); c > 0 && (int) result.size() < k; c--) {
            for (int value : buckets[c]) {
                result.push_back(value);
                if ((int) result.size() == k) break;
            }
        }
        return result;
    }
};
