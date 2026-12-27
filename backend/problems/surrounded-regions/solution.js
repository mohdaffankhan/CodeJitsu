/**
 * @param {character[][]} board
 */
function solve(board) {
    const m = board.length, n = board[0].length;
    const stack = [];
    for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
            if ((r === 0 || c === 0 || r === m - 1 || c === n - 1) && board[r][c] === "O") {
                board[r][c] = "S";
                stack.push([r, c]);
            }
        }
    }
    while (stack.length) {
        const [r, c] = stack.pop();
        for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
            if (x >= 0 && x < m && y >= 0 && y < n && board[x][y] === "O") {
                board[x][y] = "S";
                stack.push([x, y]);
            }
        }
    }
    for (const row of board) for (let c = 0; c < n; c++) row[c] = row[c] === "S" ? "O" : "X";
}
