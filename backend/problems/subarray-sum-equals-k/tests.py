import random


def generate():
    rng = random.Random(31)
    tests = [
        [[5], 5],
        [[5], -5],
        [[0, 0, 0, 0], 0],
        [[-1, -1, 1], 0],
        [[1, -1, 1, -1, 1], 1],
        [[1000, -1000, 1000], 10000000],
        [[-1000] * 7, -3000],
    ]
    tests.append([[rng.randint(-5, 5) for _ in range(80)], 3])
    # Large: small values give very many matches; O(n^2) pairs is 2 * 10^8.
    tests.append([[rng.randint(-2, 2) for _ in range(20000)], 4])
    tests.append([[rng.randint(-1000, 1000) for _ in range(20000)], 777])
    # Large: all zeros with k = 0, every one of the n(n+1)/2 subarrays counts.
    tests.append([[0] * 20000, 0])
    return tests
