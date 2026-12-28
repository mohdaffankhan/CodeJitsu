from math import comb


def generate():
    tests = [[1, 1], [1, 100], [100, 1], [2, 2], [7, 3], [10, 10], [2, 100], [3, 100], [17, 18], [18, 17], [16, 18]]
    for m, n in tests:
        assert comb(m + n - 2, m - 1) <= 2 * 10**9
    return tests
