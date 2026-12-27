import random

INT_MIN, INT_MAX = -2**31, 2**31 - 1


def ops_case(rng, n, lo, hi, push_bias):
    ops, args = ["MinStack"], [[]]
    size = 0
    for _ in range(n):
        if size == 0 or rng.random() < push_bias:
            ops.append("push")
            args.append([rng.randint(lo, hi)])
            size += 1
        else:
            op = rng.choice(["pop", "top", "getMin", "getMin"])
            ops.append(op)
            args.append([])
            if op == "pop":
                size -= 1
    return [ops, args]


def generate():
    rng = random.Random(61)
    tests = [
        [["MinStack", "push", "top", "getMin"], [[], [7], [], []]],
        [["MinStack", "push", "push", "getMin", "pop", "getMin"], [[], [INT_MAX], [INT_MIN], [], [], []]],
        [["MinStack", "push", "push", "push", "getMin", "pop", "getMin", "pop", "getMin"], [[], [1], [1], [2], [], [], [], [], []]],
        [["MinStack", "push", "push", "pop", "push", "getMin", "top"], [[], [5], [3], [], [4], [], []]],
    ]
    tests.append(ops_case(rng, 30, -5, 5, 0.5))
    tests.append(ops_case(rng, 500, -1000, 1000, 0.55))
    tests.append(ops_case(rng, 4000, INT_MIN, INT_MAX, 0.5))
    # Large: the stack grows deep, so scanning it for the minimum is O(n) per call.
    ops, args = ["MinStack"], [[]]
    for i in range(5000):
        ops.append("push")
        args.append([rng.randint(-50, 50) - i // 10])
    for _ in range(4900):
        op = rng.choice(["getMin", "getMin", "top", "pop"])
        ops.append(op)
        args.append([])
    tests.append([ops, args])
    return tests
