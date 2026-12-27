import random


def solved_grid(rng):
    """A random complete Sudoku: shuffle digits, bands, stacks, rows and columns of a base pattern."""
    def shuffled_groups():
        groups = list(range(3))
        rng.shuffle(groups)
        order = []
        for g in groups:
            inner = list(range(3))
            rng.shuffle(inner)
            order += [g * 3 + i for i in inner]
        return order

    digits = list("123456789")
    rng.shuffle(digits)
    rows, cols = shuffled_groups(), shuffled_groups()
    pattern = lambda r, c: (3 * (r % 3) + r // 3 + c) % 9
    return [[digits[pattern(r, c)] for c in cols] for r in rows]


def puzzle(rng, filled):
    grid = solved_grid(rng)
    cells = [(r, c) for r in range(9) for c in range(9)]
    keep = set(rng.sample(cells, filled))
    return [[grid[r][c] if (r, c) in keep else "." for c in range(9)] for r in range(9)]


def valid(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                continue
            keys = [("r", r, d), ("c", c, d), ("b", r // 3 * 3 + c // 3, d)]
            if any(k in seen for k in keys):
                return False
            seen.update(keys)
    return True


def with_clash(rng, kind):
    """Valid puzzle, then place one digit that repeats only in the given unit kind."""
    while True:
        board = puzzle(rng, 30)
        r, c = rng.randrange(9), rng.randrange(9)
        if board[r][c] != ".":
            continue
        if kind == "row":
            others = [board[r][j] for j in range(9) if j // 3 != c // 3]
        elif kind == "col":
            others = [board[i][c] for i in range(9) if i // 3 != r // 3]
        else:
            others = [board[i][j] for i in range(r // 3 * 3, r // 3 * 3 + 3)
                      for j in range(c // 3 * 3, c // 3 * 3 + 3) if i != r and j != c]
        for d in rng.sample([x for x in others if x != "."], len([x for x in others if x != "."])):
            board[r][c] = d
            row = [board[r][j] for j in range(9) if j != c]
            col = [board[i][c] for i in range(9) if i != r]
            box = [board[i][j] for i in range(r // 3 * 3, r // 3 * 3 + 3)
                   for j in range(c // 3 * 3, c // 3 * 3 + 3) if (i, j) != (r, c)]
            hits = {"row": d in row, "col": d in col, "box": d in box}
            if hits[kind] and sum(hits.values()) == 1:
                assert not valid(board)
                return [board]
        board[r][c] = "."


def generate():
    rng = random.Random(17)
    tests = [[[["."] * 9 for _ in range(9)]]]
    tests.append([solved_grid(rng)])
    for filled in (17, 25, 40):
        tests.append([puzzle(rng, filled)])
    for kind in ("row", "col", "box"):
        tests.append(with_clash(rng, kind))
    full = solved_grid(rng)
    full[4][4], full[4][5] = full[4][5], full[4][4]  # swapping breaks the columns
    tests.append([full])
    return tests
