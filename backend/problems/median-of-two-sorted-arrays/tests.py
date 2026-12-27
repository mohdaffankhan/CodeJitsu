import random


def arr(rng, n, lo=-10**6, hi=10**6):
    return sorted(rng.randint(lo, hi) for _ in range(n))


def generate():
    rng = random.Random(161)
    tests = [
        [[], [1]],
        [[2], []],
        [[], [2, 3]],
        [[0, 0], [0, 0]],
        [[1, 2], [-1, 3]],
        [[100000], [100001]],
        [[1, 3, 5, 7, 9], [2]],
        [[-1000000, -1000000], [1000000, 1000000, 1000000]],
        [[1, 2, 3], [4, 5, 6, 7, 8, 9, 10]],
        [arr(rng, 7, -20, 20), arr(rng, 12, -20, 20)],
        [arr(rng, 1000), arr(rng, 1000)],
        [arr(rng, 1), arr(rng, 999)],
        [arr(rng, 0), arr(rng, 1000)],
        [arr(rng, 999), arr(rng, 1000)],
    ]
    return tests
