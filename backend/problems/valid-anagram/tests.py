import random
import string


def rand_word(rng, n, alphabet=string.ascii_lowercase):
    return "".join(rng.choice(alphabet) for _ in range(n))


def shuffled(rng, s):
    chars = list(s)
    rng.shuffle(chars)
    return "".join(chars)


def generate():
    rng = random.Random(5)
    tests = [
        ["a", "a"],
        ["a", "b"],
        ["ab", "a"],
        ["aab", "abb"],
        ["anagram", "nagaram"],
        ["zzzz", "zzzz"],
    ]
    w = rand_word(rng, 300, "abc")
    tests.append([w, shuffled(rng, w)])
    # Large positive case.
    big = rand_word(rng, 100000)
    tests.append([big, shuffled(rng, big)])
    # Large negative case: one letter swapped for another.
    t = list(shuffled(rng, big))
    i = rng.randrange(len(t))
    t[i] = "a" if t[i] != "a" else "b"
    tests.append([big, "".join(t)])
    return tests
