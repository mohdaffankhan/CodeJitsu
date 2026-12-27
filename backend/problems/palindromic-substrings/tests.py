import random


def generate():
    rng = random.Random(67)
    tests = [
        ["z"],
        ["ab"],
        ["abba"],
        ["racecar"],
        ["abacdfgdcaba"],
        ["".join(rng.choice("ab") for _ in range(60))],
        ["".join(rng.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(1000))],
        ["".join(rng.choice("ab") for _ in range(1000))],
        ["a" * 1000],
        ["ab" * 500],
    ]
    return tests
