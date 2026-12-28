import random

HI = 10 ** 6


def case(rng, n, max_len):
    out = []
    for _ in range(n):
        s = rng.randint(0, HI - 1)
        out.append([s, min(HI, s + rng.randint(1, max_len))])
    return [out]


def generate():
    rng = random.Random(37)
    tests = [
        [[[0, 1]]],
        [[[0, HI], [0, HI]]],
        [[[1, 5], [5, 10], [10, 15]]],
        [[[1, 10], [2, 7], [3, 19], [8, 12], [10, 20], [11, 30]]],
        [[[9, 10], [4, 9], [4, 17]]],
    ]
    tests.append(case(rng, 100, 50000))
    tests.append(case(rng, 3000, 1000))
    tests.append(case(rng, 10 ** 4, 200000))
    tests.append(case(rng, 10 ** 4, 50))
    chain = [[i * 100, i * 100 + 100] for i in range(10 ** 4)]
    rng.shuffle(chain)
    tests.append([chain])
    return tests
