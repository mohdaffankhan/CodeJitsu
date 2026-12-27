import random


def generate():
    rng = random.Random(83)
    tests = [
        [[5]],
        [[-10000, 10000]],
        [[3, 2, 1]],
        [[1, 3, 6, 7, 9, 4, 10, 5, 6]],
        [[4, 10, 4, 3, 8, 9]],
        [[rng.randint(-20, 20) for _ in range(40)]],
        [list(range(-1250, 1250))],
        [list(range(2500, 0, -1))],
        [[rng.randint(-10**4, 10**4) for _ in range(2500)]],
        [[rng.randint(-50, 50) for _ in range(2500)]],
    ]
    return tests
