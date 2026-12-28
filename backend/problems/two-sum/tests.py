import random


def unique_pair_case(rng, n, lo, hi):
    """Distinct values, so exactly one pair can hit the target (sums of other pairs are checked)."""
    while True:
        nums = rng.sample(range(lo, hi), n)
        i, j = sorted(rng.sample(range(n), 2))
        target = nums[i] + nums[j]
        seen, pairs = set(), 0
        for x in nums:
            if target - x in seen:
                pairs += 1
            seen.add(x)
        if pairs == 1:
            return [nums, target]


def generate():
    rng = random.Random(7)
    tests = [
        [[-1, -2, -3, -4, -5], -8],
        [[0, 4, 3, 0], 0],
        [[1000000000, -999999995, 5], 5],
        [[5, 75, 25], 100],
    ]
    for n, lo, hi in [(10, -50, 50), (200, -10**6, 10**6), (2000, -10**9, 10**9), (10000, -10**9, 10**9)]:
        tests.append(unique_pair_case(rng, n, lo, hi))
    return tests
