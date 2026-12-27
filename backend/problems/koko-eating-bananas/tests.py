import random


def generate():
    rng = random.Random(121)
    tests = [
        [[1], 1],
        [[1000000000], 1],
        [[1000000000], 1000000000],
        [[1000000000], 2],
        [[5, 5, 5], 3],
        [[5, 5, 5], 15],
        [[312884470], 312884469],
        [[rng.randint(1, 100) for _ in range(50)], 120],
    ]
    # Large: answers near 10^9, so trying speeds one by one is hopeless.
    piles = [rng.randint(1, 10**9) for _ in range(10**4)]
    tests.append([piles, 10**4])
    tests.append([piles, 10**4 + 37])
    tests.append([piles, 10**9])
    tests.append([[rng.randint(10**8, 10**9) for _ in range(10**4)], 123456789])
    return tests
