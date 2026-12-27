/**
 * @param {string} s
 * @param {number} k
 * @return {number}
 */
function characterReplacement(s, k) {
    const counts = new Array(26).fill(0);
    let left = 0, maxCount = 0;
    for (let right = 0; right < s.length; right++) {
        const c = s.charCodeAt(right) - 65;
        maxCount = Math.max(maxCount, ++counts[c]);
        if (right - left + 1 - maxCount > k) {
            counts[s.charCodeAt(left) - 65]--;
            left++;
        }
    }
    return s.length - left;
}
