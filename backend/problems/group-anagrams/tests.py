import random
import string


def word(rng, k):
    return "".join(rng.choice("abcde") for _ in range(k))


def generate():
    rng = random.Random(6)
    tests = [[["", ""]], [["ab", "ba", "abc", "cab", "bca", "x"]], [["aaa", "aa", "a"]]]
    for n, k in [(20, 3), (200, 4), (3000, 6), (10000, 3)]:
        tests.append([[word(rng, rng.randint(0, k)) for _ in range(n)]])
    tests.append([["".join(rng.choice(string.ascii_lowercase) for _ in range(100)) for _ in range(300)]])
    return tests
