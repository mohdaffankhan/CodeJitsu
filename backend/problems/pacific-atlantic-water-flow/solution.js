/**
 * @param {number[][]} heights
 * @return {number[][]}
 */
function pacificAtlantic(heights) {
    const m = heights.length, n = heights[0].length;
    const climb = (sources) => {
        const seen = Array.from({ length: m }, () => new Array(n).fill(false));
        const stack = [];
        for (const [r, c] of sources) {
            if (!seen[r][c]) { seen[r][c] = true; stack.push([r, c]); }
        }
        while (stack.length) {
            const [r, c] = stack.pop();
            for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
                if (x >= 0 && x < m && y >= 0 && y < n && !seen[x][y] && heights[x][y] >= heights[r][c]) {
                    seen[x][y] = true;
                    stack.push([x, y]);
                }
            }
        }
        return seen;
    };
    const pacificSources = [], atlanticSources = [];
    for (let c = 0; c < n; c++) { pacificSources.push([0, c]); atlanticSources.push([m - 1, c]); }
    for (let r = 0; r < m; r++) { pacificSources.push([r, 0]); atlanticSources.push([r, n - 1]); }
    const pacific = climb(pacificSources), atlantic = climb(atlanticSources);
    const result = [];
    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (pacific[r][c] && atlantic[r][c]) result.push([r, c]);
    return result;
}
