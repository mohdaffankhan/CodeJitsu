import random
import string

ALPHABET = string.ascii_lowercase + string.digits


def word(rng, lo, hi):
    return "".join(rng.choice(ALPHABET) for _ in range(rng.randint(lo, hi)))


def ops_case(rng, n, keys, max_gap, set_bias):
    names = [word(rng, 1, 6) for _ in range(keys)]
    ops, args = ["TimeMap"], [[]]
    t = 0
    for _ in range(n):
        if rng.random() < set_bias:
            t += rng.randint(1, max_gap)
            ops.append("set")
            args.append([rng.choice(names), word(rng, 1, 5), t])
        else:
            key = rng.choice(names) if rng.random() < 0.9 else word(rng, 7, 8)
            ops.append("get")
            args.append([key, rng.randint(1, t + 2 * max_gap)])
    assert t <= 10**7
    return [ops, args]


def generate():
    rng = random.Random(151)
    tests = [
        [["TimeMap", "get"], [[], ["a", 1]]],
        [["TimeMap", "set", "get", "get"], [[], ["a", "x", 5], ["a", 4], ["a", 5]]],
        [["TimeMap", "set", "set", "get", "get", "get"], [[], ["k", "v1", 10], ["k", "v2", 20], ["k", 15], ["k", 25], ["k", 9]]],
        [["TimeMap", "set", "set", "get", "get"], [[], ["a", "one", 1], ["b", "two", 2], ["a", 2], ["b", 1]]],
        [["TimeMap", "set", "get"], [[], ["love", "high", 10000000], ["love", 10000000]]],
    ]
    tests.append(ops_case(rng, 40, 3, 5, 0.5))
    tests.append(ops_case(rng, 1000, 20, 50, 0.5))
    # Large: one hot key with thousands of versions, so scanning its history
    # on every get is slow.
    tests.append(ops_case(rng, 9000, 2, 1000, 0.5))
    return tests
