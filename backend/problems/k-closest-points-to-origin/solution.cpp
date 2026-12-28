class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        priority_queue<pair<int, int>> heap; // (squared distance, index), largest on top
        for (int i = 0; i < (int) points.size(); i++) {
            int x = points[i][0], y = points[i][1];
            heap.push({x * x + y * y, i});
            if ((int) heap.size() > k) heap.pop();
        }
        vector<vector<int>> result;
        while (!heap.empty()) {
            result.push_back(points[heap.top().second]);
            heap.pop();
        }
        return result;
    }
};
