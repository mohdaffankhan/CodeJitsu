import random


def rotated(rng, n, r=None):
    values = sorted(rng.sample(range(-10**4, 10**4 + 1), n))
    r = rng.randrange(n) if r is None else r
    return values[n - r:] + values[:n - r]


def generate():
    rng = random.Random(141)
    tests = [
        [[1], 1],
        [[3, 1], 1],
        [[3, 1], 3],
        [[3, 1], 2],
        [[1, 3], 3],
        [[5, 1, 3], 5],
        [[5, 1, 3], 3],
        [[4, 5, 6, 7, 8, 1, 2, 3], 8],
    ]
    small = rotated(rng, 25)
    tests.append([small, small[rng.randrange(25)]])
    big = rotated(rng, 10**4)
    tests.append([big, big[0]])
    tests.append([big, big[-1]])
    tests.append([big, big[rng.randrange(10**4)]])
    present = set(big)
    tests.append([big, next(v for v in range(-10**4, 10**4 + 1) if v not in present)])
    return tests
