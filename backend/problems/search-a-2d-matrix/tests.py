import random


def matrix(rng, m, n, lo=-10**4, hi=10**4):
    values = sorted(rng.sample(range(lo, hi + 1), m * n))
    # Allow repeats inside a row but keep rows strictly separated.
    rows = [values[r * n:(r + 1) * n] for r in range(m)]
    for row in rows:
        for c in range(1, n):
            if rng.random() < 0.2:
                row[c] = row[c - 1]
    return rows


def generate():
    rng = random.Random(111)
    tests = [
        [[[5]], 5],
        [[[5]], 6],
        [[[1], [3]], 3],
        [[[1], [3]], 2],
        [[[1, 3]], 3],
        [[[1, 1, 1], [2, 2, 2]], 2],
        [[[-10000, -5], [0, 10000]], 10000],
        [[[-10000, -5], [0, 10000]], -10000],
    ]
    a = matrix(rng, 7, 9)
    tests.append([a, a[3][4]])
    big = matrix(rng, 100, 100, -10**4, 10**4)
    tests.append([big, big[63][17]])
    present = {v for row in big for v in row}
    missing = next(v for v in range(big[50][0], 10**4) if v not in present)
    tests.append([big, missing])
    tests.append([big, 10**4 if 10**4 not in present else -10**4 if -10**4 not in present else 0])
    return tests
