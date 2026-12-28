import random


def generate():
    rng = random.Random(79)
    tests = [
        ["a", ["a"]],
        ["a", ["b"]],
        ["aaaaaaa", ["aaaa", "aaa"]],
        ["cars", ["car", "ca", "rs"]],
        ["goalspecial", ["go", "goal", "goals", "special"]],
        ["abcd", ["a", "abc", "b", "cd"]],
    ]
    # Exponentially many partial splits, then a dead end.
    tests.append(["a" * 299 + "b", ["a" * k for k in range(1, 11)]])
    tests.append(["a" * 300, ["a" * k for k in range(2, 21, 2)] + ["b"]])
    tests.append(["a" * 299 + "b", ["a" * k for k in range(1, 21)] + ["ab" + "c" * k for k in range(18)] + ["b"]])
    # Random dictionary of 1000 words; s built from words (true).
    letters = "abc"
    words = set()
    while len(words) < 1000:
        words.add("".join(rng.choice(letters) for _ in range(rng.randint(5, 20))))
    words = sorted(words)
    pieces = []
    while sum(map(len, pieces)) < 280:
        pieces.append(rng.choice(words))
    s = "".join(pieces)[:300]
    tests.append([s, words])
    tests.append([s[:-1] + "d", words])
    for t in tests:
        assert 1 <= len(t[0]) <= 300 and len(t[1]) <= 1000 and len(set(t[1])) == len(t[1])
        assert all(1 <= len(w) <= 20 for w in t[1])
    return tests
