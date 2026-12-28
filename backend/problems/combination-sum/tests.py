import random


def count(candidates, target):
    ways = [1] + [0] * target
    for c in candidates:
        for t in range(c, target + 1):
            ways[t] += ways[t - c]
    return ways[target]


def generate():
    rng = random.Random(27)
    tests = [
        [[2], 2],
        [[40], 40],
        [[3, 5], 1],
        [[7, 3, 2], 18],
        [[8, 6, 4, 2], 16],
    ]
    while len(tests) < 10:
        n = rng.randint(3, 30)
        cands = rng.sample(range(2, 41), n)
        target = rng.randint(10, 40)
        c = count(cands, target)
        if 60 <= c < 150 or (len(tests) < 7 and 1 <= c < 150):
            tests.append([cands, target])
    for cands, target in tests:
        assert count(cands, target) < 150
    return tests
