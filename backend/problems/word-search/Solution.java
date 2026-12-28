class Solution {
    public boolean exist(char[][] board, String word) {
        int[] have = new int[128], need = new int[128];
        for (char[] row : board) for (char ch : row) have[ch]++;
        for (char ch : word.toCharArray()) need[ch]++;
        for (int i = 0; i < 128; i++) if (have[i] < need[i]) return false;
        char[] w = word.toCharArray();
        if (have[w[w.length - 1]] < have[w[0]]) {
            for (int i = 0, j = w.length - 1; i < j; i++, j--) {
                char t = w[i];
                w[i] = w[j];
                w[j] = t;
            }
        }
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, w, r, c, 0)) return true;
        return false;
    }

    private boolean dfs(char[][] board, char[] w, int r, int c, int i) {
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] != w[i]) return false;
        if (i == w.length - 1) return true;
        board[r][c] = '#';
        boolean found = dfs(board, w, r + 1, c, i + 1) || dfs(board, w, r - 1, c, i + 1)
                || dfs(board, w, r, c + 1, i + 1) || dfs(board, w, r, c - 1, i + 1);
        board[r][c] = w[i];
        return found;
    }
}
