import random


def generate():
    rng = random.Random(61)
    tests = [
        [[5]],
        [[0]],
        [[1, 9]],
        [[2, 1, 1, 2]],
        [[0, 0, 0, 0]],
        [[400] * 100],
        [[rng.randint(0, 20) for _ in range(15)]],
        [[rng.randint(0, 400) for _ in range(100)]],
        [[rng.randint(0, 400) for _ in range(99)]],
    ]
    return tests
