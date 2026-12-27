import random

LIMIT = 2 ** 31


def check(nums):
    # Every subset product fits in 32 bits iff the product of all absolute values does
    # (ignoring zeros), since |x| >= 1 for non-zero x.
    p = 1
    for x in nums:
        if x != 0:
            p *= abs(x)
    assert p < LIMIT, p
    return [nums]


def mostly_units(rng, n, extras, zeros):
    nums = [rng.choice((1, -1)) for _ in range(n - len(extras) - zeros)] + extras + [0] * zeros
    rng.shuffle(nums)
    return check(nums)


def generate():
    rng = random.Random(21)
    tests = [
        check([0, 0]),
        check([5, -7]),
        check([0, 4, 0, 2]),
        check([30, 30, 30, 30, 30, 30]),
        check([-30, 2, 1, -1, 3]),
        check([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
    ]
    tests.append(mostly_units(rng, 200, [2, -3, 5, 7, -2, 11, 3], 0))
    tests.append(mostly_units(rng, 3000, [13, -2, 4, 3], 0))
    # Large: one zero, so every answer except one is 0 (keeps the output small).
    tests.append(mostly_units(rng, 25000, [2, 3, -5, 7, 2], 1))
    # Large: no zeros, outputs are small powers of two with varying sign.
    tests.append(mostly_units(rng, 12000, [2, 2, -2, 2], 0))
    return tests
