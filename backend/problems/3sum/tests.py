import json
import random


def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums)):
        if i and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            s = nums[i] + nums[lo] + nums[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
                hi -= 1
    return out


def checked(nums, max_out=55000):
    size = len(json.dumps(three_sum(nums), separators=(",", ":")))
    assert size <= max_out, size
    return [nums]


def generate():
    rng = random.Random(43)
    tests = [
        checked([0, 0, 0]),
        checked([1, 1, 1]),
        checked([-100000, 50000, 50000]),
        checked([-2, 0, 1, 1, 2]),
        checked([3, -2, 1, 0]),
        checked([-1, 0, 1, 0]),
    ]
    tests.append(checked([rng.randint(-10, 10) for _ in range(60)]))
    tests.append(checked([rng.randint(-100000, 100000) for _ in range(500)]))
    # Large: n = 3000 makes an O(n^3) scan of all triples far too slow. Mostly odd values
    # (three odd numbers never sum to 0) keep the number of answers, and the output, small.
    odd = [rng.randrange(-99999, 100000, 2) for _ in range(2950)]
    even = [rng.randrange(-100000, 100001, 2) for _ in range(50)]
    big = odd + even
    rng.shuffle(big)
    tests.append(checked(big))
    # Large with heavy repetition: many position triples, few distinct value triplets.
    tests.append(checked([rng.randint(-50, 50) for _ in range(3000)]))
    return tests
