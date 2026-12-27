/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number}
 */
function findMedianSortedArrays(nums1, nums2) {
    const [a, b] = nums1.length <= nums2.length ? [nums1, nums2] : [nums2, nums1];
    const m = a.length, n = b.length, half = (m + n + 1) >> 1;
    let lo = 0, hi = m;
    while (true) {
        const i = (lo + hi) >> 1, j = half - i;
        const l1 = i > 0 ? a[i - 1] : -Infinity, r1 = i < m ? a[i] : Infinity;
        const l2 = j > 0 ? b[j - 1] : -Infinity, r2 = j < n ? b[j] : Infinity;
        if (l1 > r2) hi = i - 1;
        else if (l2 > r1) lo = i + 1;
        else if ((m + n) % 2 === 1) return Math.max(l1, l2);
        else return (Math.max(l1, l2) + Math.min(r1, r2)) / 2;
    }
}
