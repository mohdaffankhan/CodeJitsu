import random


def make(rng, n, missing):
    nums = [x for x in range(n + 1) if x != missing]
    rng.shuffle(nums)
    return [nums]


def generate():
    rng = random.Random(107)
    tests = [
        [[0]],
        [[1]],
        [[1, 2]],
        [[2, 0]],
        make(rng, 10, 10),
        make(rng, 50, 23),
        make(rng, 10000, 0),
        make(rng, 10000, 10000),
        make(rng, 10000, 6173),
    ]
    return tests
