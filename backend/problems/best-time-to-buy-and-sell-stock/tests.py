import random


def generate():
    rng = random.Random(67)
    tests = [
        [[5]],
        [[1, 2]],
        [[2, 1]],
        [[3, 3, 3]],
        [[0, 10000]],
        [[2, 4, 1, 3]],
        [[7, 1, 5, 3, 6, 4, 0, 4]],
    ]
    tests.append([[rng.randint(0, 50) for _ in range(100)]])
    # Large: random prices; an O(n^2) scan of all pairs is ~10^9 steps.
    tests.append([[rng.randint(0, 10000) for _ in range(45000)]])
    # Large: a steady decline with noise, so the best trade is small and hard to spot.
    n = 45000
    tests.append([[max(0, 9000 - i // 6 + rng.randint(0, 30)) for i in range(n)]])
    return tests
