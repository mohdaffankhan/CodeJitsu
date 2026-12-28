import random


def board(rng, m, n, p):
    return [["O" if rng.random() < p else "X" for _ in range(n)] for _ in range(m)]


def generate():
    rng = random.Random(33)
    tests = [
        [[["O"]]],
        [[["O", "O"], ["O", "O"]]],
        [[["X", "X", "X"], ["X", "O", "X"], ["X", "X", "X"]]],
        [[["X", "O", "X"], ["O", "X", "O"], ["X", "O", "X"]]],
        [[["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "O", "O", "O"], ["X", "X", "X", "X"]]],
    ]
    for m, n, p in [(6, 7, 0.4), (40, 30, 0.5), (100, 100, 0.45), (100, 100, 0.6)]:
        tests.append([board(rng, m, n, p)])
    # Concentric rings: alternating enclosed and border-connected regions.
    rings = [["X"] * 100 for _ in range(100)]
    for r in range(100):
        for c in range(100):
            if min(r, c, 99 - r, 99 - c) % 2 == 0:
                rings[r][c] = "O"
    rings[2][50] = "O"
    tests.append([rings])
    return tests
