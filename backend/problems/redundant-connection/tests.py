import random


def make(rng, n, path=False):
    nodes = list(range(1, n + 1))
    rng.shuffle(nodes)
    edges = set()
    for i in range(1, n):
        parent = nodes[i - 1] if path else nodes[rng.randrange(i)]
        a, b = sorted((parent, nodes[i]))
        edges.add((a, b))
    while True:
        a, b = sorted(rng.sample(range(1, n + 1), 2))
        if (a, b) not in edges:
            edges.add((a, b))
            break
    edges = [list(e) for e in edges]
    rng.shuffle(edges)
    return [edges]


def generate():
    rng = random.Random(23)
    tests = [
        [[[1, 2], [2, 3], [1, 3]]],
        [[[1, 3], [2, 3], [1, 2]]],
        [[[1, 2], [2, 3], [3, 4], [4, 5], [1, 5]]],
        [[[1, 5], [1, 2], [2, 3], [3, 4], [4, 5]]],
        [[[2, 3], [1, 2], [1, 4], [4, 5], [3, 4], [5, 6]]],
    ]
    tests.append(make(rng, 10))
    tests.append(make(rng, 100))
    tests.append(make(rng, 1000))
    tests.append(make(rng, 1000, path=True))
    return tests
