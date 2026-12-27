/**
 * @param {string} beginWord
 * @param {string} endWord
 * @param {string[]} wordList
 * @return {number}
 */
function ladderLength(beginWord, endWord, wordList) {
    const unused = new Set(wordList);
    if (!unused.has(endWord)) return 0;
    unused.delete(beginWord);
    const letters = "abcdefghijklmnopqrstuvwxyz";
    let level = [beginWord];
    let steps = 1;
    while (level.length) {
        const next = [];
        for (const word of level) {
            for (let i = 0; i < word.length; i++) {
                const prefix = word.slice(0, i), suffix = word.slice(i + 1);
                for (const ch of letters) {
                    const candidate = prefix + ch + suffix;
                    if (!unused.has(candidate)) continue;
                    if (candidate === endWord) return steps + 1;
                    unused.delete(candidate);
                    next.push(candidate);
                }
            }
        }
        level = next;
        steps++;
    }
    return 0;
}
