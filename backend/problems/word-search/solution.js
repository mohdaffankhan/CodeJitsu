/**
 * @param {character[][]} board
 * @param {string} word
 * @return {boolean}
 */
function exist(board, word) {
    const m = board.length, n = board[0].length;
    const have = new Map();
    for (const row of board) for (const ch of row) have.set(ch, (have.get(ch) || 0) + 1);
    const need = new Map();
    for (const ch of word) need.set(ch, (need.get(ch) || 0) + 1);
    for (const [ch, cnt] of need) if ((have.get(ch) || 0) < cnt) return false;
    if ((have.get(word[word.length - 1]) || 0) < (have.get(word[0]) || 0)) word = [...word].reverse().join("");

    const dfs = (r, c, i) => {
        if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] !== word[i]) return false;
        if (i === word.length - 1) return true;
        board[r][c] = "#";
        const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
        board[r][c] = word[i];
        return found;
    };

    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (dfs(r, c, 0)) return true;
    return false;
}
