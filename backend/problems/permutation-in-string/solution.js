/**
 * @param {string} s1
 * @param {string} s2
 * @return {boolean}
 */
function checkInclusion(s1, s2) {
    const m = s1.length;
    if (m > s2.length) return false;
    // diff[c] = count in window - count in s1; `bad` counts letters with diff != 0
    const diff = new Array(26).fill(0);
    for (let i = 0; i < m; i++) diff[s1.charCodeAt(i) - 97]--;
    let bad = diff.filter((d) => d !== 0).length;
    const add = (c, delta) => {
        if (diff[c] === 0) bad++;
        diff[c] += delta;
        if (diff[c] === 0) bad--;
    };
    for (let i = 0; i < s2.length; i++) {
        add(s2.charCodeAt(i) - 97, 1);
        if (i >= m) add(s2.charCodeAt(i - m) - 97, -1);
        if (i >= m - 1 && bad === 0) return true;
    }
    return false;
}
