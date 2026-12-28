import random


def points(rng, n, lo, hi):
    seen = set()
    while len(seen) < n:
        seen.add((rng.randint(lo, hi), rng.randint(lo, hi)))
    out = [list(p) for p in seen]
    rng.shuffle(out)
    return out


def mst(pts):
    n = len(pts)
    best = [float("inf")] * n
    used = [False] * n
    best[0] = 0
    total = 0
    for _ in range(n):
        u = min((i for i in range(n) if not used[i]), key=lambda i: best[i])
        used[u] = True
        total += best[u]
        for v in range(n):
            if not used[v]:
                d = abs(pts[u][0] - pts[v][0]) + abs(pts[u][1] - pts[v][1])
                if d < best[v]:
                    best[v] = d
    return total


def generate():
    rng = random.Random(53)
    tests = [
        [[[0, 0]]],
        [[[1000000, -1000000], [-1000000, 1000000]]],
        [[[0, 0], [1, 1], [1, 0], [-1, 1]]],
        [[[2, -3], [-17, -8], [13, 8], [-17, -15]]],
        [[[i, 0] for i in range(0, 50, 5)]],
    ]
    tests.append([points(rng, 50, -100, 100)])
    tests.append([points(rng, 300, -10**6, 10**6)])
    tests.append([points(rng, 1000, -10**6, 10**6)])
    tests.append([points(rng, 1000, -40, 40)])
    for t in tests:
        assert mst(t[0]) < 2**31
    return tests
