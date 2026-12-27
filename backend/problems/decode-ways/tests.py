import random


def count(s):
    prev, cur = 0, 1
    for i in range(len(s)):
        nxt = cur if s[i] != "0" else 0
        if i > 0 and 10 <= int(s[i - 1:i + 1]) <= 26:
            nxt += prev
        prev, cur = cur, nxt
    return cur


def big(rng, length, lo):
    """A length-`length` string whose answer is in [lo, 2^31)."""
    while True:
        s = "".join(rng.choice("1111222334567890") for _ in range(length))
        if s[0] != "0" and lo <= count(s) < 2**31:
            return s


def generate():
    rng = random.Random(71)
    tests = [
        ["0"],
        ["10"],
        ["27"],
        ["100"],
        ["2101"],
        ["1201234"],
        ["301"],
        ["1" * 45],
        ["2" * 44 + "6"],
        [big(rng, 100, 10**9)],
        [big(rng, 100, 10**8)],
    ]
    for t in tests:
        assert count(t[0]) < 2**31
    return tests
