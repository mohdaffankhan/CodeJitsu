import random


def generate():
    rng = random.Random(11)
    tests = [[[7]], [[1, 1, 2]], [[-5000, 5000]], [[0, 0, 0, 0]]]
    for n in (10, 100, 1000, 5000):
        tests.append([[rng.randint(-5000, 5000) for _ in range(n)]])
    return tests
