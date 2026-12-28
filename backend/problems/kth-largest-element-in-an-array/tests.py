import random


def generate():
    rng = random.Random(25)
    tests = [
        [[7], 1],
        [[-1, -1], 2],
        [[2, 1], 1],
        [[5, 5, 5, 5, 5], 3],
        [[-10000, 10000, 0], 3],
        [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10],
    ]
    for n, lo, hi in [(100, -50, 50), (5000, -10 ** 4, 10 ** 4)]:
        tests.append([[rng.randint(lo, hi) for _ in range(n)], rng.randint(1, n)])
    n = 3 * 10 ** 4
    tests.append([[rng.randint(-10 ** 4, 10 ** 4) for _ in range(n)], n // 2])
    tests.append([[rng.choice([1, 2]) for _ in range(n)], n - 7])
    tests.append([sorted(rng.randint(-10 ** 4, 10 ** 4) for _ in range(n)), 1])
    return tests
