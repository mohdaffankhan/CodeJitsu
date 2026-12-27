import random

LIMIT = 10 ** 4


def d2(p):
    return p[0] * p[0] + p[1] * p[1]


def valid(points, k):
    ds = sorted(d2(p) for p in points)
    return k == len(points) or ds[k - 1] < ds[k]


def case(rng, n, k, span):
    while True:
        pts = [[rng.randint(-span, span), rng.randint(-span, span)] for _ in range(n)]
        if valid(pts, k):
            return [pts, k]


def generate():
    rng = random.Random(24)
    tests = [
        [[[0, 0]], 1],
        [[[1, 1], [1, 1], [5, 5]], 2],
        [[[-LIMIT, -LIMIT], [LIMIT, LIMIT - 1], [0, LIMIT]], 2],
        [[[3, 4], [-4, -3], [0, 5], [1, 1]], 4],
        [[[2, 0], [0, 3], [-1, -1], [7, 7], [0, 0]], 3],
    ]
    tests.append(case(rng, 50, 7, 20))
    tests.append(case(rng, 1000, 400, 1000))
    tests.append(case(rng, LIMIT, 3000, LIMIT))
    tests.append(case(rng, LIMIT, 1, LIMIT))
    for t in tests:
        assert valid(*t)
    return tests
