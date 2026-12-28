import random

HI = 10 ** 5


def disjoint(rng, n, hi):
    points = sorted(rng.sample(range(hi + 1), 2 * n))
    # Pair consecutive points; allow some zero-length intervals.
    out = []
    for i in range(n):
        a, b = points[2 * i], points[2 * i + 1]
        out.append([a, a] if rng.random() < 0.1 else [a, b])
    return out


def generate():
    rng = random.Random(35)
    tests = [
        [[], [0, 0]],
        [[[1, 5]], [6, 8]],
        [[[1, 5]], [0, 0]],
        [[[1, 5]], [5, 7]],
        [[[3, 4]], [1, 10]],
        [[[1, 2], [5, 6]], [3, 4]],
        [[[1, 2], [5, 6]], [2, 5]],
        [[[0, 0], [2, 2], [4, 4]], [4, 4]],
    ]
    small = disjoint(rng, 20, 200)
    tests.append([small, [50, 120]])
    big = disjoint(rng, 3500, HI)
    tests.append([big, [HI - 3, HI]])
    big = disjoint(rng, 3500, HI)
    tests.append([big, [20000, 60000]])
    for intervals, _ in tests:
        for i in range(len(intervals) - 1):
            assert intervals[i][1] < intervals[i + 1][0]
    return tests
