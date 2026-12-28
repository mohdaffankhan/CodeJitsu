import random

LIMIT = 2**31


def div(a, b):
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q


def apply(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return div(a, b)


def expression(rng, operands, weights):
    """Random valid RPN with the given number of operands; all values stay in int32."""
    tokens, stack = [], []
    left = operands
    while left or len(stack) > 1:
        if left and (len(stack) < 2 or rng.random() < 0.5):
            v = rng.randint(-200, 200)
            tokens.append(str(v))
            stack.append(v)
            left -= 1
            continue
        b, a = stack.pop(), stack.pop()
        ops = [op for op in "+-*/" if not (op == "/" and b == 0) and -LIMIT <= apply(op, a, b) < LIMIT]
        op = rng.choices(ops, [weights[o] for o in ops])[0]
        tokens.append(op)
        stack.append(apply(op, a, b))
    return tokens


def generate():
    rng = random.Random(71)
    w = {"+": 3, "-": 3, "*": 2, "/": 2}
    tests = [
        [["42"]],
        [["-200"]],
        [["7", "-2", "/"]],
        [["-7", "2", "/"]],
        [["3", "4", "-"]],
        [["0", "5", "/"]],
        [["200", "200", "*", "200", "*", "200", "*"]],
        [["-200", "200", "*", "200", "*", "200", "*", "3", "/"]],
    ]
    tests.append([expression(rng, 15, w)])
    tests.append([expression(rng, 300, w)])
    tests.append([expression(rng, 5000, {"+": 2, "-": 2, "*": 3, "/": 2})])
    return tests
