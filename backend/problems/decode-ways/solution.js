/**
 * @param {string} s
 * @return {number}
 */
function numDecodings(s) {
    let prev = 0, cur = 1;
    for (let i = 0; i < s.length; i++) {
        let next = s[i] !== "0" ? cur : 0;
        if (i > 0 && (s[i - 1] === "1" || (s[i - 1] === "2" && s[i] <= "6"))) next += prev;
        prev = cur;
        cur = next;
    }
    return cur;
}
