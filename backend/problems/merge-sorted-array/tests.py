import random


def case(rng, m, n, lo, hi):
    a = sorted(rng.randint(lo, hi) for _ in range(m))
    b = sorted(rng.randint(lo, hi) for _ in range(n))
    return [a + [0] * n, m, b, n]


def generate():
    rng = random.Random(61)
    tests = [
        [[0], 0, [1], 1],
        [[1], 1, [], 0],
        [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3],
        [[1, 2, 3, 0, 0, 0], 3, [4, 5, 6], 3],
        [[2, 2, 0, 0], 2, [2, 2], 2],
        [[-1000000000, 1000000000, 0], 2, [0], 1],
        [[0, 0, 0], 0, [-5, -5, 7], 3],
    ]
    tests.append(case(rng, 10, 15, -20, 20))
    tests.append(case(rng, 100, 100, -10**9, 10**9))
    tests.append(case(rng, 199, 1, -50, 50))
    tests.append(case(rng, 1, 199, -50, 50))
    return tests
