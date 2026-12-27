import random


def make(rng, pairs, lo, hi):
    values = rng.sample(range(lo, hi + 1), pairs + 1)
    nums = values[1:] * 2 + [values[0]]
    rng.shuffle(nums)
    return [nums]


def generate():
    rng = random.Random(103)
    tests = [
        [[-30000]],
        [[0, 7, 7]],
        [[-1, -1, -2]],
        [[30000, -30000, 30000]],
        [[5, 3, 5, 0, 0]],
        make(rng, 20, -50, 50),
        make(rng, 5000, -30000, 30000),
        make(rng, 14999, -30000, 30000),
        make(rng, 14999, -30000, 30000),
    ]
    return tests
