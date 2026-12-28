import random
import string
from collections import Counter


def min_windows(s, t):
    """Return (length, count) of the shortest windows of s covering t; (0, 0) if none."""
    need = Counter(t)
    if any(Counter(s)[c] < k for c, k in need.items()):
        return 0, 0
    # Shortest length with the classic sliding window.
    cnt = dict(need)
    missing, left, best = len(t), 0, len(s) + 1
    for right, c in enumerate(s):
        if cnt.get(c, 0) > 0:
            missing -= 1
        cnt[c] = cnt.get(c, 0) - 1
        while missing == 0:
            best = min(best, right - left + 1)
            d = s[left]
            cnt[d] += 1
            if cnt[d] > 0:
                missing += 1
            left += 1
    # Count windows of exactly that length that cover t.
    window = Counter(s[:best])
    deficit = sum(max(0, k - window[c]) for c, k in need.items())
    count = 1 if deficit == 0 else 0
    for i in range(best, len(s)):
        a, b = s[i], s[i - best]
        if a in need and window[a] < need[a]:
            deficit -= 1
        window[a] += 1
        window[b] -= 1
        if b in need and window[b] < need[b]:
            deficit += 1
        if deficit == 0:
            count += 1
    return best, count


def unique_case(rng, n, m, alphabet, t_alphabet=None):
    while True:
        s = "".join(rng.choice(alphabet) for _ in range(n))
        t = "".join(rng.choice(t_alphabet or alphabet) for _ in range(m))
        length, count = min_windows(s, t)
        if count <= 1:
            return [s, t]


def generate():
    rng = random.Random(31)
    tests = [
        ["a", "b"],
        ["ab", "b"],
        ["aa", "aa"],
        ["bba", "ab"],
        ["cabwefgewcwaefgcf", "cae"],
        ["aAbBcC", "Ab"],
    ]
    tests.append(unique_case(rng, 40, 4, "abcdef"))
    tests.append(unique_case(rng, 2000, 15, string.ascii_letters))
    # Large: t is long, so the answer is a long window and O(n^2) scans time out.
    tests.append(unique_case(rng, 100000, 3000, string.ascii_lowercase))
    tests.append(unique_case(rng, 100000, 60, string.ascii_letters))
    for s, t in tests:
        assert min_windows(s, t)[1] <= 1
    return tests
