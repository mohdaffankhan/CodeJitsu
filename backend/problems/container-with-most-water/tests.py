import random


def generate():
    rng = random.Random(47)
    tests = [
        [[0, 0]],
        [[10000, 10000]],
        [[1, 1000, 1]],
        [[5, 4, 3, 2, 1]],
        [[1, 2, 3, 4, 5, 6]],
        [[0, 7, 0, 0, 7, 0]],
    ]
    tests.append([[rng.randint(0, 100) for _ in range(50)]])
    tests.append([[rng.randint(0, 10000) for _ in range(2000)]])
    # Large: random heights (~40k walls; O(n^2) is ~8 * 10^8 pairs).
    tests.append([[rng.randint(0, 10000) for _ in range(40000)]])
    # Large: a tall "mountain" in the middle, low walls at the ends.
    n = 45000
    tests.append([[min(10000, 1 + min(i, n - 1 - i) // 2) for i in range(n)]])
    return tests
