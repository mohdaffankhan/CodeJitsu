/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function subsets(nums) {
    const result = [], current = [];
    const walk = (i) => {
        if (i === nums.length) { result.push([...current]); return; }
        walk(i + 1);
        current.push(nums[i]);
        walk(i + 1);
        current.pop();
    };
    walk(0);
    return result;
}
