class Solution {
    int m, n;

    void climb(const vector<vector<int>>& h, vector<vector<bool>>& seen, queue<pair<int, int>> q) {
        int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (int d = 0; d < 4; d++) {
                int x = r + dr[d], y = c + dc[d];
                if (x >= 0 && x < m && y >= 0 && y < n && !seen[x][y] && h[x][y] >= h[r][c]) {
                    seen[x][y] = true;
                    q.push({x, y});
                }
            }
        }
    }

public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        m = heights.size();
        n = heights[0].size();
        vector<vector<bool>> pacific(m, vector<bool>(n)), atlantic(m, vector<bool>(n));
        queue<pair<int, int>> pq, aq;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 || c == 0) { pacific[r][c] = true; pq.push({r, c}); }
                if (r == m - 1 || c == n - 1) { atlantic[r][c] = true; aq.push({r, c}); }
            }
        }
        climb(heights, pacific, pq);
        climb(heights, atlantic, aq);
        vector<vector<int>> result;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (pacific[r][c] && atlantic[r][c]) result.push_back({r, c});
        return result;
    }
};
