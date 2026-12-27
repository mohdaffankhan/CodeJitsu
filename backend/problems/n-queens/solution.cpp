class Solution {
    int n;
    vector<string> board;
    vector<bool> cols, diag, anti;
    vector<vector<string>> result;

    void place(int r) {
        if (r == n) {
            result.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            int d = r - c + n, a = r + c;
            if (cols[c] || diag[d] || anti[a]) continue;
            cols[c] = diag[d] = anti[a] = true;
            board[r][c] = 'Q';
            place(r + 1);
            board[r][c] = '.';
            cols[c] = diag[d] = anti[a] = false;
        }
    }

public:
    vector<vector<string>> solveNQueens(int n) {
        this->n = n;
        board.assign(n, string(n, '.'));
        cols.assign(n, false);
        diag.assign(2 * n, false);
        anti.assign(2 * n, false);
        place(0);
        return result;
    }
};
