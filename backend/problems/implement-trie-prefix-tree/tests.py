import random


def word(rng, alphabet, lo, hi):
    return "".join(rng.choice(alphabet) for _ in range(rng.randint(lo, hi)))


def stream(rng, n, alphabet, lo, hi):
    ops, args, inserted = ["Trie"], [[]], []
    for _ in range(n):
        r = rng.random()
        if r < 0.4 or not inserted:
            w = word(rng, alphabet, lo, hi)
            inserted.append(w)
            ops.append("insert")
            args.append([w])
            continue
        if rng.random() < 0.5:
            base = rng.choice(inserted)
            w = base[: rng.randint(1, len(base))]
        else:
            w = word(rng, alphabet, lo, hi)
        ops.append("search" if r < 0.7 else "startsWith")
        args.append([w])
    return [ops, args]


def generate():
    rng = random.Random(21)
    tests = [
        [["Trie", "search", "startsWith"], [[], ["a"], ["a"]]],
        [["Trie", "insert", "search", "startsWith", "search", "startsWith"], [[], ["a"], ["a"], ["a"], ["aa"], ["aa"]]],
        [["Trie", "insert", "insert", "search", "search", "startsWith", "startsWith"],
         [[], ["abc"], ["abc"], ["abc"], ["ab"], ["abc"], ["abcd"]]],
        [["Trie", "insert", "insert", "search", "search", "startsWith"],
         [[], ["car"], ["card"], ["car"], ["ca"], ["cards"]]],
    ]
    tests.append(stream(rng, 40, "ab", 1, 4))
    tests.append(stream(rng, 600, "abc", 1, 8))
    tests.append(stream(rng, 5000, "abcdefghijklmnopqrstuvwxyz", 1, 12))
    tests.append(stream(rng, 8000, "abcd", 4, 14))
    big = "z" * 100
    ops, args = ["Trie"], [[]]
    for i in range(300):
        w = big[: 1 + i % 100] if i % 2 else "y" * (1 + i % 100)
        ops.append(["insert", "search", "startsWith"][i % 3])
        args.append([w])
    tests.append([ops, args])
    return tests
