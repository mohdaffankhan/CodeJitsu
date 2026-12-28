class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
        int m = nums1.length, n = nums2.length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (true) {
            int i = (lo + hi) / 2, j = half - i;
            int l1 = i > 0 ? nums1[i - 1] : Integer.MIN_VALUE;
            int r1 = i < m ? nums1[i] : Integer.MAX_VALUE;
            int l2 = j > 0 ? nums2[j - 1] : Integer.MIN_VALUE;
            int r2 = j < n ? nums2[j] : Integer.MAX_VALUE;
            if (l1 > r2) hi = i - 1;
            else if (l2 > r1) lo = i + 1;
            else if ((m + n) % 2 == 1) return Math.max(l1, l2);
            else return ((double) Math.max(l1, l2) + Math.min(r1, r2)) / 2.0;
        }
    }
}
