/**
 * @param {number} n
 * @return {string[]}
 */
function generateParenthesis(n) {
    const result = [];
    const build = (s, open, close) => {
        if (close === n) {
            result.push(s);
            return;
        }
        if (open < n) build(s + "(", open + 1, close);
        if (close < open) build(s + ")", open, close + 1);
    };
    build("", 0, 0);
    return result;
}
