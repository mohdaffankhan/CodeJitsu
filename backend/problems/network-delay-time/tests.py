import random


def random_graph(rng, n, m, wmax):
    pairs = set()
    while len(pairs) < m:
        u, v = rng.sample(range(1, n + 1), 2)
        pairs.add((u, v))
    return [[u, v, rng.randint(0, wmax)] for u, v in sorted(pairs, key=lambda _: rng.random())]


def generate():
    rng = random.Random(41)
    tests = [
        [[[1, 2, 0]], 2, 1],
        [[[1, 2, 5], [2, 1, 5]], 3, 1],
        [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1],
        [[[1, 2, 1], [2, 3, 7], [1, 3, 4], [2, 1, 2]], 3, 2],
        [[[3, 1, 5], [3, 2, 2], [2, 1, 2], [3, 4, 1], [4, 5, 1], [5, 6, 1], [6, 7, 1], [7, 1, 1]], 7, 3],
    ]
    tests.append([random_graph(rng, 30, 120, 100), 30, 5])
    tests.append([random_graph(rng, 100, 6000, 100), 100, 37])
    tests.append([random_graph(rng, 100, 300, 100), 100, 1])
    # Long chain where the slow direct links lose to many fast hops.
    chain = [[i, i + 1, 1] for i in range(1, 100)] + [[1, i, 100] for i in range(3, 101)]
    rng.shuffle(chain)
    tests.append([chain, 100, 1])
    # Node 100 is unreachable.
    g = [e for e in random_graph(rng, 100, 5000, 100) if e[1] != 100]
    tests.append([g, 100, 50])
    return tests
