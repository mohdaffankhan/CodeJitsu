import random
import string


def rand_str(rng, n, alphabet=string.ascii_lowercase):
    return "".join(rng.choice(alphabet) for _ in range(n))


def generate():
    rng = random.Random(21)
    tests = [
        ["a", "a"],
        ["a", "b"],
        ["abc", "ab"],
        ["abc", "bbbca"],
        ["hello", "ooolleoooleh"],
        ["aab", "abaab"],
        ["adc", "dcda"],
    ]
    # Large, true: a shuffled copy of s1 is hidden near the end of s2.
    s1 = rand_str(rng, 3000)
    block = list(s1)
    rng.shuffle(block)
    body = rand_str(rng, 96000)
    tests.append([s1, body[:90000] + "".join(block) + body[90000:]])
    # Large, false: s2 avoids the letter 'z', which s1 needs.
    s1 = rand_str(rng, 2000) + "z"
    tests.append([s1, rand_str(rng, 100000, string.ascii_lowercase[:25])])
    return tests
