import random


def generate():
    rng = random.Random(5)
    tests = [[[[5]]], [[[], [1], []]], [[[1, 1, 1], [1, 1]]], [[[-3, 0, 2], [-10, 10]]]]
    for k, max_len in [(5, 10), (50, 30), (500, 20), (2000, 5)]:
        lists = [sorted(rng.randint(-10**4, 10**4) for _ in range(rng.randint(0, max_len))) for _ in range(k)]
        tests.append([lists])
    return tests
