import random


def grid(rng, m, n, weights):
    return [[rng.choices([0, 1, 2], weights)[0] for _ in range(n)] for _ in range(m)]


def generate():
    rng = random.Random(31)
    tests = [
        [[[0]]],
        [[[1]]],
        [[[2]]],
        [[[1, 2]]],
        [[[2, 1, 1, 1, 1, 1, 1, 1, 1, 2]]],
        [[[1, 1, 1], [1, 1, 1], [1, 1, 2]]],
    ]
    for m, n, w in [(5, 5, [2, 7, 1]), (10, 10, [1, 8, 1]), (10, 10, [3, 6, 1]), (10, 10, [0, 20, 1])]:
        tests.append([grid(rng, m, n, w)])
    snake = [[1] * 10 for _ in range(10)]
    for r in range(1, 10, 2):
        for c in range(10):
            snake[r][c] = 0
        snake[r][9 if r % 4 == 1 else 0] = 1
    snake[0][0] = 2
    tests.append([snake])
    return tests
