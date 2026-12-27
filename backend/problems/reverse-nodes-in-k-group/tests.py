import random


def generate():
    rng = random.Random(16)
    tests = [
        [[1], 1],
        [[1, 2, 3], 1],
        [[1, 2, 3], 3],
        [[1, 2, 3, 4, 5, 6], 2],
        [[1, 2, 3, 4, 5, 6, 7, 8], 3],
    ]
    for n, k in [(20, 7), (1000, 10), (5000, 2), (5000, 5000), (4999, 1250)]:
        tests.append([[rng.randint(0, 1000) for _ in range(n)], k])
    return tests
