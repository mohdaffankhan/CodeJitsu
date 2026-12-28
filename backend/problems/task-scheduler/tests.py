import random

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def generate():
    rng = random.Random(26)
    tests = [
        [["A"], 0],
        [["A"], 100],
        [["A", "A"], 100],
        [["A", "B", "C", "D"], 3],
        [["A", "A", "A", "A", "B", "C", "D", "E", "F", "G"], 2],
        [["A", "A", "B", "B", "C", "C"], 5],
    ]
    for n_tasks, letters, n in [(60, "ABCD", 3), (500, LETTERS, 7), (10 ** 4, LETTERS, 100), (10 ** 4, LETTERS, 25)]:
        tests.append([[rng.choice(letters) for _ in range(n_tasks)], n])
    skewed = ["Q"] * 4000 + [rng.choice(LETTERS) for _ in range(6000)]
    rng.shuffle(skewed)
    tests.append([skewed, 1])
    return tests
