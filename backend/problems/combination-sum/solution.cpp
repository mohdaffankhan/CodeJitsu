class Solution {
    vector<vector<int>> result;
    vector<int> current;

    void build(const vector<int>& c, int start, int remaining) {
        if (remaining == 0) {
            result.push_back(current);
            return;
        }
        for (int i = start; i < (int) c.size() && c[i] <= remaining; i++) {
            current.push_back(c[i]);
            build(c, i, remaining - c[i]);
            current.pop_back();
        }
    }

public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<int> sorted = candidates;
        sort(sorted.begin(), sorted.end());
        build(sorted, 0, target);
        return result;
    }
};
