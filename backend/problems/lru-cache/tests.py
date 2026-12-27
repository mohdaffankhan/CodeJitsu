import random


def ops_case(rng, capacity, n, key_range):
    ops, args = ["LRUCache"], [[capacity]]
    for _ in range(n):
        if rng.random() < 0.5:
            ops.append("get")
            args.append([rng.randrange(key_range)])
        else:
            ops.append("put")
            args.append([rng.randrange(key_range), rng.randrange(100000)])
    return [ops, args]


def generate():
    rng = random.Random(11)
    tests = [
        [["LRUCache", "put", "get", "put", "get", "get"], [[1], [2, 1], [2], [3, 2], [2], [3]]],
        [["LRUCache", "put", "put", "put", "get", "get"], [[2], [1, 1], [1, 5], [2, 2], [1], [2]]],
        [["LRUCache", "get", "put", "get"], [[1], [5], [5, 7], [5]]],
    ]
    for capacity, n, keys in [(2, 30, 4), (3, 200, 10), (50, 2000, 120), (1000, 8000, 3000), (3000, 12000, 10001)]:
        tests.append(ops_case(rng, capacity, n, keys))
    return tests
