import random


def generate():
    rng = random.Random(29)
    tests = [
        [[1]],
        [[0, 0, 0]],
        [[1, 2, 3]],
        [[0, 0, 1]],
        [[1, 0, 0]],
        [[-2147483648, 0, 2147483647, 0, -1]],
    ]
    tests.append([[rng.choice([0, 0, rng.randint(-99, 99)]) for _ in range(60)]])
    # Large: mostly zeros so the output stays small; shifting each zero out is O(n^2).
    n = 10000
    tests.append([[0 if rng.random() < 0.7 else rng.randint(1, 9) for _ in range(n)]])
    tests.append([[0] * (n // 2) + [rng.randint(-9, 9) or 1 for _ in range(n // 2)]])
    return tests
