/**
 * @param {string} s
 * @param {string} t
 * @return {string}
 */
function minWindow(s, t) {
    const need = new Array(128).fill(0);
    for (let i = 0; i < t.length; i++) need[t.charCodeAt(i)]++;
    let missing = t.length, left = 0, bestStart = 0, bestLen = Infinity;
    for (let right = 0; right < s.length; right++) {
        const c = s.charCodeAt(right);
        if (need[c] > 0) missing--;
        need[c]--;
        while (missing === 0) {
            if (right - left + 1 < bestLen) {
                bestStart = left;
                bestLen = right - left + 1;
            }
            const d = s.charCodeAt(left++);
            need[d]++;
            if (need[d] > 0) missing++;
        }
    }
    return bestLen === Infinity ? "" : s.substring(bestStart, bestStart + bestLen);
}
