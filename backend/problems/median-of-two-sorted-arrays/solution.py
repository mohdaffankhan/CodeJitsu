class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        a, b = (nums1, nums2) if len(nums1) <= len(nums2) else (nums2, nums1)
        m, n = len(a), len(b)
        half = (m + n + 1) // 2
        lo, hi = 0, m
        while True:
            i = (lo + hi) // 2  # elements taken from a
            j = half - i  # elements taken from b
            l1 = a[i - 1] if i > 0 else -math.inf
            r1 = a[i] if i < m else math.inf
            l2 = b[j - 1] if j > 0 else -math.inf
            r2 = b[j] if j < n else math.inf
            if l1 > r2:
                hi = i - 1
            elif l2 > r1:
                lo = i + 1
            else:
                if (m + n) % 2:
                    return float(max(l1, l2))
                return (max(l1, l2) + min(r1, r2)) / 2
