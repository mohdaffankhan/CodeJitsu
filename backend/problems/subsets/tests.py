import random


def generate():
    rng = random.Random(2)
    tests = [[[5, -5]], [[-10]], [[1, 2, 3, 4]]]
    for n in (5, 7, 9, 10, 10):
        tests.append([rng.sample(range(-10, 11), n)])
    return tests
