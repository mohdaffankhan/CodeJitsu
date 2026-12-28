import random


def words(rng, count, length, alphabet):
    out = set()
    while len(out) < count:
        out.add("".join(rng.choice(alphabet) for _ in range(length)))
    return sorted(out)


def generate():
    rng = random.Random(31)
    tests = [
        ["a", "c", ["a", "b", "c"]],
        ["ab", "cd", ["ad", "cd"]],
        ["ab", "cd", ["cd"]],
        ["hot", "dog", ["hot", "dog"]],
        ["hot", "dog", ["hot", "dog", "dot"]],
        ["lost", "miss", ["most", "mist", "miss", "lost", "fist", "fish"]],
    ]
    # Medium random dictionary, reachable target.
    lst = words(rng, 300, 3, "abcdefgh")
    rng.shuffle(lst)
    tests.append([lst[0], lst[-1], lst[1:]])
    # Large: 5000 words of length 5 over a small alphabet (dense graph).
    lst = words(rng, 5000, 5, "abcdefgh")
    rng.shuffle(lst)
    tests.append(["aaaaa", lst[-1], lst])
    # Large: 5000 words of length 10, a long chain hidden among noise.
    chain = ["a" * 10]
    cur = list(chain[0])
    for i in range(10):
        cur[i] = "z"
        chain.append("".join(cur))
        cur[i] = "y"
        chain.append("".join(cur))
    noise = words(rng, 4970, 10, "abcdefghijklmnopqrstuvwxyz")
    lst = sorted(set(noise[:5000 - 20]) | set(chain[1:]))
    rng.shuffle(lst)
    tests.append([chain[0], chain[-1], lst])
    # Large, unreachable: endWord not in the list.
    lst = words(rng, 5000, 4, "abcdefghijk")
    if "zzzz" in lst:
        lst.remove("zzzz")
    tests.append(["aaaa", "zzzz", lst])
    for t in tests:
        assert len(t[2]) <= 5000 and len(set(t[2])) == len(t[2]) and t[0] != t[1]
        assert all(len(w) == len(t[0]) for w in t[2] + [t[1]])
    return tests
