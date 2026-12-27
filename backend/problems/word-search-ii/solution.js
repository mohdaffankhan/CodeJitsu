/**
 * @param {character[][]} board
 * @param {string[]} words
 * @return {string[]}
 */
function findWords(board, words) {
    const root = new Map();
    for (const w of words) {
        let node = root;
        for (const ch of w) {
            if (!node.has(ch)) node.set(ch, new Map());
            node = node.get(ch);
        }
        node.word = w;
    }

    const m = board.length, n = board[0].length;
    const found = [];
    const dfs = (r, c, parent) => {
        const ch = board[r][c];
        const node = parent.get(ch);
        if (!node) return;
        if (node.word !== undefined) {
            found.push(node.word);
            node.word = undefined;
        }
        board[r][c] = "#";
        if (r + 1 < m && board[r + 1][c] !== "#") dfs(r + 1, c, node);
        if (r > 0 && board[r - 1][c] !== "#") dfs(r - 1, c, node);
        if (c + 1 < n && board[r][c + 1] !== "#") dfs(r, c + 1, node);
        if (c > 0 && board[r][c - 1] !== "#") dfs(r, c - 1, node);
        board[r][c] = ch;
        if (node.size === 0 && node.word === undefined) parent.delete(ch);
    };

    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) dfs(r, c, root);
    return found;
}
