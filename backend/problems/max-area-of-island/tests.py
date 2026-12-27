import random


def grid(rng, m, n, p):
    return [[1 if rng.random() < p else 0 for _ in range(n)] for _ in range(m)]


def generate():
    rng = random.Random(30)
    tests = [[[[0]]], [[[1]]], [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], [[[1, 1, 1, 1, 1]]], [[[1], [1], [0], [1]]]]
    for m, n, p in [(8, 9, 0.5), (30, 40, 0.55), (50, 50, 0.6), (50, 50, 0.4)]:
        tests.append([grid(rng, m, n, p)])
    tests.append([[[1] * 50 for _ in range(50)]])
    spiral = [[0] * 50 for _ in range(50)]
    for r in range(50):
        for c in range(50):
            if r % 2 == 0 or (r % 4 == 1 and c == 49) or (r % 4 == 3 and c == 0):
                spiral[r][c] = 1
    tests.append([spiral])
    return tests
