import random
from collections import deque


def both(h):
    m, n = len(h), len(h[0])

    def reach(sources):
        seen = set(sources)
        q = deque(sources)
        while q:
            r, c = q.popleft()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < m and 0 <= y < n and (x, y) not in seen and h[x][y] >= h[r][c]:
                    seen.add((x, y))
                    q.append((x, y))
        return seen

    pac = reach([(0, c) for c in range(n)] + [(r, 0) for r in range(1, m)])
    atl = reach([(m - 1, c) for c in range(n)] + [(r, n - 1) for r in range(m - 1)])
    return len(pac & atl)


def generate():
    rng = random.Random(32)
    tests = [
        [[[7]]],
        [[[1, 2, 3]]],
        [[[3], [2], [1]]],
        [[[5, 5], [5, 5]]],
        [[[1, 2, 3], [8, 9, 4], [7, 6, 5]]],
        [[[10, 10, 10], [10, 1, 10], [10, 10, 10]]],
    ]
    tests.append([[[rng.randint(0, 10) for _ in range(12)] for _ in range(9)]])
    tests.append([[[rng.randint(0, 10 ** 5) for _ in range(60)] for _ in range(60)]])
    tests.append([[[rng.randint(0, 999) for _ in range(200)] for _ in range(200)]])
    # A central plateau that drains to both oceans along two channels.
    m = n = 200
    h = [[rng.randint(0, 50) for _ in range(n)] for _ in range(m)]
    for r in range(60, 120):
        for c in range(60, 120):
            h[r][c] = 900
    for i in range(60):
        h[90][i] = 100 + i
        h[i][90] = 100 + i
    for i in range(80):
        h[90][199 - i] = 100 + i
        h[199 - i][90] = 100 + i
    tests.append([h])
    for t in tests:
        assert both(t[0]) <= 6000
    return tests
