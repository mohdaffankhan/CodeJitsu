import random


def generate():
    rng = random.Random(28)
    tests = [[[-10]], [[10, -10]], [[3, 1, 2]], [[0, -1, 1, 5]]]
    for n in (5, 6, 6):
        tests.append([rng.sample(range(-10, 11), n)])
    tests.append([[-10, -9, -8, 8, 9, 10]])
    return tests
