import random


def generate():
    rng = random.Random(171)
    tests = [
        [[-1]],
        [[0]],
        [[-3, -1, -2]],
        [[-10000, -10000]],
        [[2, -1, 2]],
        [[3, -4, 5, -1, 2]],
        [[1, 2, 3, -100, 4, 5]],
        [[rng.randint(-100, 100) for _ in range(500)]],
        [[10**4] * 1000 + [-10**4] * 50 + [10**4] * 1000],
    ]
    # Large: an O(n^2) sum over every block times out.
    tests.append([[rng.randint(-999, 999) for _ in range(50000)]])
    tests.append([[rng.randint(-99, 90) for _ in range(70000)]])
    return tests
