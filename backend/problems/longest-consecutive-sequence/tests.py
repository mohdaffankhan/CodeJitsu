import random


def generate():
    rng = random.Random(23)
    tests = [
        [[7]],
        [[2, 2, 2]],
        [[-1000000000, 1000000000]],
        [[1000000000, 999999999, -1000000000, -999999999, 999999998]],
        [[0, -1, -2, 5, 6, 7, 8]],
        [[10, 30, 20]],
    ]
    small = list(range(-20, -5)) + list(range(3, 12)) * 2 + [100, 200]
    rng.shuffle(small)
    tests.append([small])
    # Large: several runs of different lengths, shuffled, plus scattered noise.
    nums = []
    start = -100000
    for length in (4000, 9000, 5000, 8999):
        nums += list(range(start, start + length))
        start += length + rng.randint(2, 1000)
    nums += [rng.randint(-10**9, -910000000) * 2 for _ in range(1500)]  # even values only: short runs at most
    nums += rng.sample(nums, 1500)  # duplicates
    rng.shuffle(nums)
    tests.append([nums])
    # Large: one long run with every value repeated.
    run = list(range(-16000, 16000))
    run = run[: 16000] + run[16001:]  # a hole splits it into 16000 and 15999
    vals = run + rng.sample(run, 1500)
    rng.shuffle(vals)
    tests.append([vals])
    return tests
