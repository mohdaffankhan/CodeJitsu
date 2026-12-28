class Solution {
    private int n;
    private int[] queens;
    private boolean[] cols, diag, anti;
    private List<List<String>> result;

    public List<List<String>> solveNQueens(int n) {
        this.n = n;
        queens = new int[n];
        cols = new boolean[n];
        diag = new boolean[2 * n];
        anti = new boolean[2 * n];
        result = new ArrayList<>();
        place(0);
        return result;
    }

    private void place(int r) {
        if (r == n) {
            List<String> board = new ArrayList<>();
            for (int c : queens) {
                char[] row = new char[n];
                Arrays.fill(row, '.');
                row[c] = 'Q';
                board.add(new String(row));
            }
            result.add(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            int d = r - c + n, a = r + c;
            if (cols[c] || diag[d] || anti[a]) continue;
            cols[c] = diag[d] = anti[a] = true;
            queens[r] = c;
            place(r + 1);
            cols[c] = diag[d] = anti[a] = false;
        }
    }
}
