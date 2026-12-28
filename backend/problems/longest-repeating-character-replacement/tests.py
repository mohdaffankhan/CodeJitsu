import random
import string


def generate():
    rng = random.Random(73)
    tests = [
        ["A", 0],
        ["A", 1],
        ["AB", 0],
        ["ABCDE", 5],
        ["AAAA", 0],
        ["BAAAB", 2],
        ["ABBBACCCCD", 1],
    ]
    tests.append(["".join(rng.choice("ABC") for _ in range(300)), 7])
    # Large: k = 0 means the longest run of equal letters.
    tests.append(["".join(rng.choice("AB") for _ in range(100000)), 0])
    # Large: full alphabet, moderate k.
    tests.append(["".join(rng.choice(string.ascii_uppercase) for _ in range(100000)), 500])
    # Large: a skewed distribution so one letter dominates long stretches.
    letters = "QQQQQQQRSTU"
    tests.append(["".join(rng.choice(letters) for _ in range(100000)), 1000])
    return tests
