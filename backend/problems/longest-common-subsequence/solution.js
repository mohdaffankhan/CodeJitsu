/**
 * @param {string} text1
 * @param {string} text2
 * @return {number}
 */
function longestCommonSubsequence(text1, text2) {
    const m = text2.length;
    let prev = new Array(m + 1).fill(0);
    for (const a of text1) {
        const cur = new Array(m + 1).fill(0);
        for (let j = 1; j <= m; j++) {
            cur[j] = a === text2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
        }
        prev = cur;
    }
    return prev[m];
}
