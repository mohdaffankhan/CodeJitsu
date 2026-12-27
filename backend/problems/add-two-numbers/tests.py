import random


def number(rng, n):
    """Digits of an n-digit number, least significant first, no leading zero."""
    digits = [rng.randint(0, 9) for _ in range(n - 1)] + [rng.randint(1, 9)]
    return digits if n > 1 else [rng.randint(0, 9)]


def generate():
    rng = random.Random(15)
    tests = [
        [[0], [5]],
        [[5], [5]],
        [[1], [9, 9, 9, 9, 9]],
        [[9] * 20, [1]],
        [[1, 8], [0]],
    ]
    for n, m in [(10, 12), (300, 299), (10000, 10000), (10000, 1)]:
        tests.append([number(rng, n), number(rng, m)])
    tests.append([[9] * 10000, [9] * 10000])
    return tests
