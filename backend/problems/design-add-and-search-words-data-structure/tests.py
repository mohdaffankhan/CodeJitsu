import random


def word(rng, alphabet, lo, hi):
    return "".join(rng.choice(alphabet) for _ in range(rng.randint(lo, hi)))


def with_dots(rng, w):
    chars = list(w)
    for _ in range(rng.randint(0, 2)):
        chars[rng.randrange(len(chars))] = "."
    return "".join(chars)


def stream(rng, n, alphabet, lo, hi):
    ops, args, added = ["WordDictionary"], [[]], []
    for _ in range(n):
        if rng.random() < 0.45 or not added:
            w = word(rng, alphabet, lo, hi)
            added.append(w)
            ops.append("addWord")
        else:
            base = rng.choice(added) if rng.random() < 0.5 else word(rng, alphabet, lo, hi)
            w = with_dots(rng, base)
            ops.append("search")
        args.append([w])
    return [ops, args]


def generate():
    rng = random.Random(22)
    tests = [
        [["WordDictionary", "search", "search"], [[], ["a"], ["."]]],
        [["WordDictionary", "addWord", "search", "search", "search", "search"], [[], ["a"], ["."], ["a"], [".."], ["b"]]],
        [["WordDictionary", "addWord", "addWord", "search", "search", "search", "search"],
         [[], ["abc"], ["ab"], ["ab."], ["a."], [".b"], ["..c"]]],
        [["WordDictionary", "addWord", "search", "search", "addWord", "search"],
         [[], ["at"], ["a"], [".at"], ["bat"], [".at"]]],
    ]
    tests.append(stream(rng, 50, "ab", 1, 4))
    tests.append(stream(rng, 800, "abcde", 1, 6))
    tests.append(stream(rng, 6000, "abcdefghijklmnopqrstuvwxyz", 1, 10))
    # Many words sharing prefixes; two-dot queries fan out widely.
    ops, args = ["WordDictionary"], [[]]
    for _ in range(3000):
        ops.append("addWord")
        args.append(["".join(rng.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(4)) + "q" * rng.randint(0, 3)])
    for _ in range(3000):
        w = "".join(rng.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(4)) + "q" * rng.randint(0, 4)
        i, j = rng.sample(range(len(w)), 2)
        w = list(w)
        w[i] = w[j] = "."
        ops.append("search")
        args.append(["".join(w)])
    tests.append([ops, args])
    return tests
