import random


def generate():
    rng = random.Random(13)
    tests = [[[1]], [[1, 2]], [[1, 2, 3]], [[7, 7, 7, 7, 7, 7]], [list(range(1, 11))]]
    for n in (31, 500, 9999, 10000):
        tests.append([[rng.randint(1, 1000) for _ in range(n)]])
    return tests
