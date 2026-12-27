import random


def generate():
    rng = random.Random(59)
    tests = [
        [[0]],
        [[1, 0]],
        [[2, 2, 2]],
        [[0, 0, 1, 1, 2, 2]],
        [[2, 2, 1, 1, 0, 0]],
        [[2, 0, 0, 0, 0, 1]],
        [[1, 1, 1, 0]],
    ]
    for n in (20, 150, 300, 300):
        tests.append([[rng.randint(0, 2) for _ in range(n)]])
    tests.append([[rng.choice((0, 2)) for _ in range(300)]])
    return tests
