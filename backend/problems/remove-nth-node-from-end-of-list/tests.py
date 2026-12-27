import random


def generate():
    rng = random.Random(14)
    tests = [
        [[1, 2], 2],
        [[5, 6, 7], 3],
        [[5, 6, 7], 1],
        [[0, 0, 0, 0], 2],
        [[9, 8, 7, 6, 5, 4], 4],
    ]
    for size, n in [(50, 25), (1000, 1000), (10000, 1), (10000, 6789)]:
        tests.append([[rng.randint(0, 100) for _ in range(size)], n])
    return tests
