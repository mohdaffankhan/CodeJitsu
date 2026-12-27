import random


def generate():
    rng = random.Random(41)
    tests = [
        [[-7], 1],
        [[1, -1], 1],
        [[9, 11], 2],
        [[4, -2], 2],
        [[5, 4, 3, 2, 1, 0, -1], 3],
        [[1, 3, 1, 2, 0, 5], 3],
        [[2, 2, 2, 2, 2], 4],
        [[rng.randint(-10**4, 10**4) for _ in range(5000)], 7],
    ]
    # Large: wide window, so the O(n*k) rescan is far too slow; output stays small.
    tests.append([[rng.randint(0, 999) for _ in range(50000)], 45000])
    # Large decreasing run: every element stays in the deque for a long time.
    tests.append([list(range(10000, -10000, -1)) + [rng.randint(-10**4, 10**4) for _ in range(5000)], 19000])
    return tests
