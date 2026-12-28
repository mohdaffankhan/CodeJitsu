import random


def generate():
    rng = random.Random(53)
    tests = [
        [[0]],
        [[5]],
        [[2, 0, 2]],
        [[1, 2, 3, 4, 5]],
        [[5, 0, 0, 0, 0, 1]],
        [[0, 0, 0]],
        [[100000, 0, 100000]],
    ]
    tests.append([[rng.randint(0, 10) for _ in range(100)]])
    # Large: random terrain.
    tests.append([[rng.randint(0, 100000) for _ in range(20000)]])
    # Large: a deep valley between two maximum walls: the answer is close to 2 * 10^9,
    # which still fits in a 32-bit signed int.
    n = 20000
    tests.append([[100000] + [rng.randint(0, 50) for _ in range(n - 2)] + [100000]])
    # Large: a sawtooth with many small basins.
    tests.append([[(i % 97) * 1000 for i in range(20000)]])
    return tests
