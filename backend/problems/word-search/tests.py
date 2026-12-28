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


def generate():
    rng = random.Random(29)
    tests = [
        [[["a"]], "a"],
        [[["a"]], "b"],
        [[["a"]], "aa"],
        [[["a", "b"], ["c", "d"]], "abdc"],
        [[["a", "b"], ["c", "d"]], "abcd"],
        [[["A", "a"], ["a", "A"]], "AaA"],
        [[["A"] * 4 for _ in range(4)], "A" * 15],
        [[["A"] * 4 for _ in range(4)], "A" * 14 + "B"],
    ]
    b = board(rng, 6, 6, "ab")
    tests.append([b, path_word(rng, b, 15)])
    b = board(rng, 6, 6, "abc")
    tests.append([b, "".join(rng.choice("abc") for _ in range(12))])
    b = board(rng, 6, 6, "ABCDEFabcdef")
    tests.append([b, path_word(rng, b, 9)])
    tests.append([[["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"],
                   ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "A"], ["A", "A", "A", "A", "A", "B"]],
                  "B" + "A" * 14])
    return tests
