import random


def rand(rng, n, letters):
    return "".join(rng.choice(letters) for _ in range(n))


def generate():
    rng = random.Random(89)
    tests = [
        ["a", "a"],
        ["a", "b"],
        ["bl", "yby"],
        ["ezupkr", "ubmrapg"],
        ["oxcpqrsvwf", "shmtulqrypy"],
        [rand(rng, 50, "abc"), rand(rng, 60, "abc")],
        [rand(rng, 1000, "abcdefghijklmnopqrstuvwxyz"), rand(rng, 1000, "abcdefghijklmnopqrstuvwxyz")],
        [rand(rng, 1000, "ab"), rand(rng, 1000, "ab")],
        ["a" * 1000, "b" * 999 + "a"],
        [rand(rng, 1000, "xyz"), rand(rng, 7, "xyz")],
    ]
    return tests
