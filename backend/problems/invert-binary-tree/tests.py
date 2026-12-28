import random


def random_tree(rng, n):
    """Level-order encoding of a random binary tree with n nodes."""
    if n == 0:
        return []
    out, slots, placed = [rng.randint(-100, 100)], 2, 1
    while placed < n:
        if rng.random() < 0.7 or slots == 1:
            out.append(rng.randint(-100, 100))
            placed += 1
            slots += 1  # one slot used, two new
        else:
            out.append(None)
            slots -= 1
    while out and out[-1] is None:
        out.pop()
    return out


def generate():
    rng = random.Random(3)
    tests = [[[1]], [[1, 2]], [[1, None, 2]], [[1, 2, None, 3, None, 4]]]
    for n in (7, 15, 40, 100):
        tests.append([random_tree(rng, n)])
    return tests
