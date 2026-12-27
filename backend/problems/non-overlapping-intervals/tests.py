import random

LO, HI = -5 * 10 ** 4, 5 * 10 ** 4


def case(rng, n, max_len):
    out = []
    for _ in range(n):
        s = rng.randint(LO, HI - 1)
        out.append([s, min(HI, s + rng.randint(1, max_len))])
    return [out]


def generate():
    rng = random.Random(36)
    tests = [
        [[[0, 1]]],
        [[[LO, HI], [0, 1], [1, 2], [2, 3]]],
        [[[1, 100], [11, 22], [1, 11], [2, 12]]],
        [[[-3, -1], [-1, 0], [-2, 5]]],
        [[[i, i + 1] for i in range(20)]],
    ]
    tests.append(case(rng, 100, 30))
    tests.append(case(rng, 2000, 500))
    tests.append(case(rng, 15000, 20))
    tests.append(case(rng, 15000, 5000))
    nested = [[-i, i] for i in range(1, 15001)]
    rng.shuffle(nested)
    tests.append([nested])
    return tests
