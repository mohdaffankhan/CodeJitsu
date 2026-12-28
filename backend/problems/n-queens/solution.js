/**
 * @param {number} n
 * @return {string[][]}
 */
function solveNQueens(n) {
    const result = [], queens = [];
    const cols = new Array(n).fill(false), diag = new Array(2 * n).fill(false), anti = new Array(2 * n).fill(false);
    const place = (r) => {
        if (r === n) {
            result.push(queens.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
            return;
        }
        for (let c = 0; c < n; c++) {
            const d = r - c + n, a = r + c;
            if (cols[c] || diag[d] || anti[a]) continue;
            cols[c] = diag[d] = anti[a] = true;
            queens.push(c);
            place(r + 1);
            queens.pop();
            cols[c] = diag[d] = anti[a] = false;
        }
    };
    place(0);
    return result;
}
