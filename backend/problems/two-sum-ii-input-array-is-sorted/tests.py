import random


def pairs(numbers, target):
    n = len(numbers)
    count = 0
    for i in range(n):
        for j in range(i + 1, n):
            if numbers[i] + numbers[j] == target:
                count += 1
    return count


def unique_case(rng, n, lo=-1000, hi=1000):
    """Every value but two is ≡ 0 (mod 3) and those two are ≡ 1, so with target ≡ 2 only
    that pair can work. Shifting all values by c keeps the pair unique and hides the pattern."""
    c = rng.randint(-200, 200)
    span_lo, span_hi = lo - c, hi - c
    zeros = [rng.randrange(span_lo + (-span_lo) % 3, span_hi + 1, 3) for _ in range(n - 2)]
    ones = [rng.randrange(span_lo + (1 - span_lo) % 3, span_hi + 1, 3) for _ in range(2)]
    values = sorted(v + c for v in zeros + ones)
    target = ones[0] + ones[1] + 2 * c
    assert lo <= min(values) and max(values) <= hi and -2000 <= target <= 2000
    return [values, target]


def generate():
    rng = random.Random(41)
    tests = [
        [[-1000, 1000], 0],
        [[-1, 0], -1],
        [[0, 0, 3, 4], 0],
        [[1, 2, 3, 4, 4, 9, 56, 90], 8],
        [[5, 25, 75], 100],
        [[-1000, -999, 997, 999], -1],
    ]
    for t in tests:
        assert pairs(*t) == 1
    small = unique_case(rng, 40)
    assert pairs(*small) == 1
    tests.append(small)
    tests.append(unique_case(rng, 2000))
    tests.append(unique_case(rng, 30000))
    tests.append(unique_case(rng, 30000, -300, 300))
    return tests
