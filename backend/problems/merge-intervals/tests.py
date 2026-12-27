import random


def generate():
    rng = random.Random(34)
    tests = [
        [[[5, 5]]],
        [[[0, 0], [0, 0]]],
        [[[1, 4], [0, 4]]],
        [[[1, 4], [2, 3]]],
        [[[2, 3], [4, 5], [6, 7], [8, 9], [1, 10]]],
        [[[1, 2], [3, 4], [5, 6]]],
        [[[9, 10], [0, 1], [1, 2], [8, 9]]],
    ]

    def case(n, max_len, hi=10 ** 4):
        out = []
        for _ in range(n):
            s = rng.randint(0, hi)
            out.append([s, min(hi, s + rng.randint(0, max_len))])
        return [out]

    tests.append(case(200, 30, 1000))
    tests.append(case(10 ** 4, 1))
    tests.append(case(10 ** 4, 50))
    tests.append([[[i, i] for i in range(0, 10 ** 4, 2)] + [[i, i + 1] for i in range(1, 10 ** 4 - 1, 1000)]])
    return tests
