/**
 * @param {number[]} candidates
 * @param {number} target
 * @return {number[][]}
 */
function combinationSum(candidates, target) {
    const sorted = [...candidates].sort((a, b) => a - b);
    const result = [], current = [];
    const build = (start, remaining) => {
        if (remaining === 0) { result.push([...current]); return; }
        for (let i = start; i < sorted.length && sorted[i] <= remaining; i++) {
            current.push(sorted[i]);
            build(i, remaining - sorted[i]);
            current.pop();
        }
    };
    build(0, target);
    return result;
}
