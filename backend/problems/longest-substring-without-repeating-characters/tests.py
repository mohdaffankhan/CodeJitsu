import random
import string

PRINTABLE = "".join(chr(c) for c in range(32, 127))


def generate():
    rng = random.Random(71)
    tests = [
        [" "],
        ["a"],
        ["au"],
        ["dvdf"],
        ["abba"],
        ["tmmzuxt"],
        ["a b\"c\\d a"],
    ]
    tests.append(["".join(rng.choice("abcdef") for _ in range(200))])
    # Large: the whole printable alphabet appears; longest windows are long.
    tests.append(["".join(rng.choice(PRINTABLE) for _ in range(50000))])
    # Large: a full permutation of the alphabet hidden inside repetitive text.
    perm = list(PRINTABLE)
    rng.shuffle(perm)
    filler = "".join(rng.choice(string.ascii_lowercase[:4]) for _ in range(24900))
    tests.append([filler + "".join(perm) + filler[::-1]])
    # Large: two characters alternating, every window longer than 2 repeats.
    tests.append(["xy" * 25000])
    for (s,) in tests:
        assert len(s) <= 50000
    return tests
