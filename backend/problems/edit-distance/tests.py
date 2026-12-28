import random


def rand(rng, n, letters):
    return "".join(rng.choice(letters) for _ in range(n))


def generate():
    rng = random.Random(97)
    tests = [
        ["", ""],
        ["abc", ""],
        ["a", "a"],
        ["a", "b"],
        ["kitten", "sitting"],
        ["sunday", "saturday"],
        [rand(rng, 40, "ab"), rand(rng, 35, "ab")],
        [rand(rng, 500, "abcdefghijklmnopqrstuvwxyz"), rand(rng, 500, "abcdefghijklmnopqrstuvwxyz")],
        [rand(rng, 500, "abc"), rand(rng, 480, "abc")],
        ["a" * 500, "a" * 250 + "b" * 250],
    ]
    return tests
