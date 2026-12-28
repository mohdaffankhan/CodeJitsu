class Solution {
    bool dfs(vector<vector<char>>& board, const string& w, int r, int c, int i) {
        if (r < 0 || c < 0 || r >= (int) board.size() || c >= (int) board[0].size() || board[r][c] != w[i]) return false;
        if (i == (int) w.size() - 1) return true;
        board[r][c] = '#';
        bool found = dfs(board, w, r + 1, c, i + 1) || dfs(board, w, r - 1, c, i + 1)
                  || dfs(board, w, r, c + 1, i + 1) || dfs(board, w, r, c - 1, i + 1);
        board[r][c] = w[i];
        return found;
    }

public:
    bool exist(vector<vector<char>>& board, string word) {
        int have[128] = {}, need[128] = {};
        for (auto& row : board) for (char ch : row) have[(int) ch]++;
        for (char ch : word) need[(int) ch]++;
        for (int i = 0; i < 128; i++) if (have[i] < need[i]) return false;
        if (have[(int) word.back()] < have[(int) word[0]]) reverse(word.begin(), word.end());
        for (int r = 0; r < (int) board.size(); r++)
            for (int c = 0; c < (int) board[0].size(); c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
};
