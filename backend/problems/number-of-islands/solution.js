/**
 * @param {character[][]} grid
 * @return {number}
 */
function numIslands(grid) {
    const m = grid.length, n = grid[0].length;
    let count = 0;
    for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
            if (grid[r][c] !== "1") continue;
            count++;
            grid[r][c] = "0";
            const stack = [[r, c]];
            while (stack.length) {
                const [i, j] = stack.pop();
                for (const [x, y] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
                    if (x >= 0 && x < m && y >= 0 && y < n && grid[x][y] === "1") {
                        grid[x][y] = "0";
                        stack.push([x, y]);
                    }
                }
            }
        }
    }
    return count;
}
