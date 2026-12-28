/**
 * @param {string} s
 * @return {number}
 */
function countSubstrings(s) {
    const n = s.length;
    let count = 0;
    for (let center = 0; center < 2 * n - 1; center++) {
        let left = center >> 1, right = left + (center & 1);
        while (left >= 0 && right < n && s[left] === s[right]) {
            count++;
            left--;
            right++;
        }
    }
    return count;
}
