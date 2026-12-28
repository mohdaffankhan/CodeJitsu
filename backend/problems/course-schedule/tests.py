import random


def dag(rng, n, m):
    """m distinct edges that respect a random topological order (so no cycle)."""
    order = list(range(n))
    rng.shuffle(order)
    edges = set()
    while len(edges) < m:
        i, j = sorted(rng.sample(range(n), 2))
        edges.add((order[j], order[i]))  # order[i] must come before order[j]
    edges = [list(e) for e in edges]
    rng.shuffle(edges)
    return edges


def generate():
    rng = random.Random(11)
    tests = [
        [1, []],
        [3, []],
        [1, [[0, 0]]],
        [3, [[0, 1], [1, 2], [2, 0]]],
        [5, [[1, 0], [2, 1], [3, 2], [4, 3]]],
        [6, [[1, 0], [2, 1], [0, 2], [4, 3], [5, 4]]],
    ]
    tests.append([100, dag(rng, 100, 400)])
    tests.append([2000, dag(rng, 2000, 5000)])
    # Large graph with one long cycle hidden among DAG edges.
    n = 2000
    edges = dag(rng, n, 3900)
    chain = rng.sample(range(n), 1000)
    present = {tuple(e) for e in edges}
    for k in range(len(chain)):
        e = (chain[(k + 1) % len(chain)], chain[k])
        if e not in present:
            present.add(e)
            edges.append(list(e))
    rng.shuffle(edges)
    assert len(edges) <= 5000
    tests.append([n, edges])
    # Long path 0 -> 1 -> ... -> 1999 (deep for recursive DFS).
    tests.append([2000, [[i + 1, i] for i in range(1999)]])
    return tests
