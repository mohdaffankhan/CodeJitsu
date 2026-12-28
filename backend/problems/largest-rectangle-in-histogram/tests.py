import random


def generate():
    rng = random.Random(91)
    tests = [
        [[0]],
        [[7]],
        [[0, 0, 0]],
        [[1, 1]],
        [[5, 4, 3, 2, 1]],
        [[1, 2, 3, 4, 5]],
        [[6, 2, 5, 4, 5, 1, 6]],
        [[3, 0, 3, 0, 3]],
        [[rng.randint(0, 50) for _ in range(500)]],
    ]
    # Large flat histogram: expanding left/right from every bar is quadratic.
    tests.append([[7] * 100000])
    # Large staircase: a nested O(n^2) scan over all ranges times out.
    tests.append([[i // 5 for i in range(45000)]])
    tests.append([[rng.randint(0, 10**4) for _ in range(40000)]])
    return tests
