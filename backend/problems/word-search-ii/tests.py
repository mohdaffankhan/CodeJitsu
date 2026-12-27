import random


def board(rng, m, n, alphabet):
    return [[rng.choice(alphabet) for _ in range(n)] for _ in range(m)]


def path_word(rng, b, length):
    m, n = len(b), len(b[0])
    r, c = rng.randrange(m), rng.randrange(n)
    seen = {(r, c)}
    out = [b[r][c]]
    while len(out) < length:
        nxt = [(r + dr, c + dc) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1))
               if 0 <= r + dr < m and 0 <= c + dc < n and (r + dr, c + dc) not in seen]
        if not nxt:
            break
        r, c = rng.choice(nxt)
        seen.add((r, c))
        out.append(b[r][c])
    return "".join(out)


def case(rng, m, n, alphabet, traced, random_words, max_len):
    b = board(rng, m, n, alphabet)
    words = set()
    while len(words) < traced:
        words.add(path_word(rng, b, rng.randint(1, max_len)))
    target = traced + random_words
    while len(words) < target:
        words.add("".join(rng.choice(alphabet) for _ in range(rng.randint(1, max_len))))
    words = sorted(words)
    rng.shuffle(words)
    return [b, words]


def generate():
    rng = random.Random(23)
    tests = [
        [[["a"]], ["a"]],
        [[["a"]], ["b", "aa"]],
        [[["a", "a"]], ["aaa", "aa", "a"]],
        [[["a", "b"], ["c", "d"]], ["ab", "cb", "ad", "bd", "ac", "ca", "da", "bc", "db", "adcb", "dabc", "abb", "acdb"]],
    ]
    tests.append(case(rng, 3, 4, "abc", 15, 15, 5))
    tests.append(case(rng, 8, 8, "abcdefgh", 200, 300, 8))
    tests.append(case(rng, 12, 12, "abcdefghijklmnopqrstuvwxyz", 2500, 7500, 10))
    tests.append(case(rng, 12, 12, "abcdef", 1500, 8500, 10))
    # A board of one letter: every all-'a' word up to length 10 is traceable.
    words = ["a" * k for k in range(1, 11)] + ["a" * k + "b" for k in range(0, 10)]
    tests.append([[["a"] * 12 for _ in range(12)], words])
    return tests
