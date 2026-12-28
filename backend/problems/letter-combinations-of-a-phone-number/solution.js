/**
 * @param {string} digits
 * @return {string[]}
 */
function letterCombinations(digits) {
    if (digits.length === 0) return [];
    const letters = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
    const result = [];
    const build = (i, prefix) => {
        if (i === digits.length) { result.push(prefix); return; }
        for (const ch of letters[digits[i]]) build(i + 1, prefix + ch);
    };
    build(0, "");
    return result;
}
