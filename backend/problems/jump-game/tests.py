import random


def no_wall(rng, n):
    """Values 1..3 plus isolated zeros that always follow a value >= 2: always solvable."""
    nums = []
    for _ in range(n):
        v = rng.randint(1, 3)
        if nums and nums[-1] >= 2 and rng.random() < 0.3:
            v = 0
        nums.append(v)
    return nums


def generate():
    rng = random.Random(181)
    tests = [
        [[0]],
        [[5]],
        [[0, 1]],
        [[1, 0]],
        [[2, 0, 0]],
        [[1, 0, 1, 0]],
        [[4, 0, 0, 0, 0, 1]],
        [[1, 1, 1, 0, 0, 0, 5, 1]],
    ]
    # Large, true: small jumps, so the answer depends on every position.
    a = no_wall(rng, 100000)
    tests.append([a])
    # Large, false: a wall of three zeros near the end that values <= 3 cannot clear.
    b = no_wall(rng, 100000)
    b[99000:99003] = [0, 0, 0]
    tests.append([b])
    # Large, true, with big jumps: marking every landing spot is too slow.
    c = [rng.randint(20000, 30000) for _ in range(35000)]
    tests.append([c])
    # Large, false with big jumps: nothing before the wall reaches past it.
    wall = 34000
    d = [rng.randint(0, wall - i) for i in range(wall)] + [0] + [rng.randint(0, 10**5) for _ in range(999)]
    d[0] = wall
    tests.append([d])
    return tests
