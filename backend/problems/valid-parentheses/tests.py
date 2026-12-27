import random

PAIRS = {"(": ")", "[": "]", "{": "}"}


def balanced(rng, n):
    """A random balanced string of length 2n."""
    out, stack = [], []
    opens = 0
    while opens < n or stack:
        if opens < n and (not stack or rng.random() < 0.5):
            b = rng.choice("([{")
            out.append(b)
            stack.append(b)
            opens += 1
        else:
            out.append(PAIRS[stack.pop()])
    return "".join(out)


def generate():
    rng = random.Random(51)
    tests = [
        ["{[]}"],
        ["("],
        [")"],
        ["]["],
        ["(("],
        ["(()"],
        ["([]{})[{()}]"],
        ["({[)]}"],
        [balanced(rng, 200)],
    ]
    # Large: deeply nested, so repeatedly deleting "()" pairs is quadratic.
    tests.append(["(" * 25000 + "[{" * 12500 + "}]" * 12500 + ")" * 25000])
    # Large and almost valid: the very last character is wrong.
    s = balanced(rng, 49000)
    tests.append([s[:-1] + ("]" if s[-1] != "]" else ")")])
    return tests
