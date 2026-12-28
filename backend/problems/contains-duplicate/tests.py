import random


def generate():
    rng = random.Random(11)
    tests = [
        [[1]],
        [[0, 0]],
        [[-1000000000, 1000000000]],
        [[1000000000, -5, 3, 1000000000]],
        [[-3, -2, -1, 0, 1, 2, 3]],
    ]
    small = rng.sample(range(-1000, 1000), 50)
    small.append(small[17])
    rng.shuffle(small)
    tests.append([small])
    # Large, all distinct: the answer is only known after looking at everything.
    tests.append([rng.sample(range(0, 100000), 36000)])
    # Large with exactly one repeated value, the copies far apart.
    big = rng.sample(range(-99999, 0), 36000)
    big[-1] = big[0]
    tests.append([big])
    return tests
