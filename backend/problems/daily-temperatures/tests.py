import random


def generate():
    rng = random.Random(81)
    tests = [
        [[50]],
        [[100, 100, 100]],
        [[90, 80, 70, 60, 50]],
        [[30, 100]],
        [[70, 70, 71, 70, 69, 72]],
        [[rng.randint(30, 100) for _ in range(300)]],
        [[rng.randint(30, 100) for _ in range(15000)]],
    ]
    # Large: temperatures never rise, so every forward scan walks to the end and
    # the quadratic approach times out (all answers are 0).
    tests.append([[99 - i * 69 // 28000 for i in range(28000)]])
    return tests
