import random
from collections import Counter


def is_unique(nums, k):
    counts = sorted(Counter(nums).values(), reverse=True)
    return k == len(counts) or counts[k - 1] > counts[k]


def random_case(rng, distinct, max_freq, lo=-10000, hi=10000):
    values = rng.sample(range(lo, hi + 1), distinct)
    freqs = [rng.randint(1, max_freq) for _ in values]
    nums = [v for v, f in zip(values, freqs) for _ in range(f)]
    rng.shuffle(nums)
    ordered = sorted(freqs, reverse=True)
    # Every k where the k-th and (k+1)-th counts differ has a unique answer.
    choices = [k for k in range(1, distinct + 1) if k == distinct or ordered[k - 1] > ordered[k]]
    k = rng.choice(choices)
    assert is_unique(nums, k)
    return [nums, k]


def generate():
    rng = random.Random(13)
    tests = [
        [[7], 1],
        [[1, 2], 2],
        [[3, 3, 3, 2, 2, 1], 1],
        [[-10000, 10000, 10000, -10000, -10000], 2],
        [[0, 0, 1, 1, 2, 2, 3], 3],
    ]
    for t in tests:
        assert is_unique(*t)
    tests.append(random_case(rng, 15, 6))
    tests.append(random_case(rng, 300, 30))
    # Large: many distinct values with varied counts (~35k elements).
    tests.append(random_case(rng, 4000, 16))
    # Large: few distinct values, very high counts.
    tests.append(random_case(rng, 40, 1500, -50, 50))
    return tests
