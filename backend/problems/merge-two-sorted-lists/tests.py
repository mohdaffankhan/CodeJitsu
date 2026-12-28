import random


def sorted_list(rng, n, lo=-10**4, hi=10**4):
    return sorted(rng.randint(lo, hi) for _ in range(n))


def generate():
    rng = random.Random(12)
    tests = [
        [[5], []],
        [[1, 2, 3], [4, 5, 6]],
        [[4, 5, 6], [1, 2, 3]],
        [[2, 2, 2], [2, 2]],
        [[-10000, 10000], [-10000, 0, 10000]],
    ]
    for n, m in [(10, 7), (200, 1), (1500, 1500), (3000, 3000)]:
        tests.append([sorted_list(rng, n), sorted_list(rng, m)])
    tests.append([sorted_list(rng, 3000, -50, 50), sorted_list(rng, 2500, -50, 50)])
    return tests
