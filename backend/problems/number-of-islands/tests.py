import random


def grid(rng, m, n, p):
    return [["1" if rng.random() < p else "0" for _ in range(n)] for _ in range(m)]


def generate():
    rng = random.Random(9)
    tests = [[[["0"]]], [[["1"]]], [[["1", "0", "1", "0", "1"]]], [[["1"], ["0"], ["1"]]]]
    for m, n, p in [(10, 10, 0.4), (50, 60, 0.5), (200, 200, 0.6), (250, 250, 0.45)]:
        tests.append([grid(rng, m, n, p)])
    tests.append([[["1"] * 200 for _ in range(200)]])
    return tests
