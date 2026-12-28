import random


def stream(rng, n, lo, hi):
    ops, args = ["MedianFinder"], [[]]
    ops.append("addNum")
    args.append([rng.randint(lo, hi)])
    for _ in range(n):
        if rng.random() < 0.6:
            ops.append("addNum")
            args.append([rng.randint(lo, hi)])
        else:
            ops.append("findMedian")
            args.append([])
    return [ops, args]


def generate():
    rng = random.Random(8)
    tests = [
        [["MedianFinder", "addNum", "findMedian"], [[], [-5], []]],
        [["MedianFinder", "addNum", "addNum", "findMedian"], [[], [-100000], [100000], []]],
        [["MedianFinder", "addNum", "addNum", "addNum", "findMedian"], [[], [2], [2], [2], []]],
    ]
    for n, lo, hi in [(20, -10, 10), (300, -1000, 1000), (1500, -10**5, 10**5), (4000, -10**5, 10**5)]:
        tests.append(stream(rng, n, lo, hi))
    return tests
