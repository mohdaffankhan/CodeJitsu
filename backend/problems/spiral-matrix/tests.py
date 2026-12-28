import random


def mat(rng, m, n):
    return [[rng.randint(-100, 100) for _ in range(n)] for _ in range(m)]


def generate():
    rng = random.Random(101)
    tests = [
        [[[7]]],
        [[[1, 2, 3, 4, 5]]],
        [[[1], [2], [3], [4]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2], [3, 4], [5, 6], [7, 8]]],
        [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]],
        [mat(rng, 5, 9)],
        [mat(rng, 9, 4)],
        [mat(rng, 100, 100)],
        [mat(rng, 100, 37)],
    ]
    return tests
