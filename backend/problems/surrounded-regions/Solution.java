class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        ArrayDeque<int[]> stack = new ArrayDeque<>();
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if ((r == 0 || c == 0 || r == m - 1 || c == n - 1) && board[r][c] == 'O') {
                    board[r][c] = 'S';
                    stack.push(new int[] {r, c});
                }
            }
        }
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!stack.isEmpty()) {
            int[] cell = stack.pop();
            for (int[] d : dirs) {
                int x = cell[0] + d[0], y = cell[1] + d[1];
                if (x >= 0 && x < m && y >= 0 && y < n && board[x][y] == 'O') {
                    board[x][y] = 'S';
                    stack.push(new int[] {x, y});
                }
            }
        }
        for (char[] row : board)
            for (int c = 0; c < n; c++) row[c] = row[c] == 'S' ? 'O' : 'X';
    }
}
