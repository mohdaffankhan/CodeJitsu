import random


def generate():
    rng = random.Random(4)
    tests = [[[[1]]], [[[1, 2], [3, 4]]]]
    for n in (3, 5, 8, 13, 20):
        tests.append([[[rng.randint(-1000, 1000) for _ in range(n)] for _ in range(n)]])
    return tests
