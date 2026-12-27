/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */
function findKthLargest(nums, k) {
    let values = nums;
    for (;;) {
        const pivot = values[Math.floor(Math.random() * values.length)];
        const greater = [], less = [];
        let equal = 0;
        for (const x of values) {
            if (x > pivot) greater.push(x);
            else if (x < pivot) less.push(x);
            else equal++;
        }
        if (k <= greater.length) values = greater;
        else if (k <= greater.length + equal) return pivot;
        else {
            k -= greater.length + equal;
            values = less;
        }
    }
}
