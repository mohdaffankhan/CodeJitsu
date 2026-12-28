import random


def generate():
    rng = random.Random(101)
    tests = [
        [[5], 5],
        [[5], -5],
        [[1, 3], 1],
        [[1, 3], 3],
        [[1, 3], 2],
        [[-10000, 10000], 10000],
        [[2, 4, 6, 8, 10], 0],
        [[2, 4, 6, 8, 10], 11],
    ]
    nums = sorted(rng.sample(range(-10**4, 10**4 + 1), 10**4))
    tests.append([nums, nums[7777]])
    tests.append([nums, nums[0]])
    absent = next(v for v in range(-10**4, 10**4 + 1) if v not in set(nums) and v > nums[0])
    tests.append([nums, absent])
    return tests
