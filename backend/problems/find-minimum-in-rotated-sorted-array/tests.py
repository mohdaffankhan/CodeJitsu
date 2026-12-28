import random


def rotated(rng, n, r=None):
    values = sorted(rng.sample(range(-10**4, 10**4 + 1), n))
    r = rng.randrange(n) if r is None else r
    return values[n - r:] + values[:n - r]


def generate():
    rng = random.Random(131)
    tests = [
        [[1]],
        [[2, 1]],
        [[1, 2]],
        [[-10000, 10000]],
        [[5, 1, 2, 3, 4]],
        [[2, 3, 4, 5, 1]],
        [rotated(rng, 37)],
        [rotated(rng, 10**4, 1)],
        [rotated(rng, 10**4, 9999)],
        [rotated(rng, 10**4, 0)],
        [rotated(rng, 10**4)],
    ]
    return tests
