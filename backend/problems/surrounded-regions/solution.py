class Solution:
    def solve(self, board: List[List[str]]) -> None:
        m, n = len(board), len(board[0])
        stack = [(r, c) for r in range(m) for c in range(n)
                 if (r in (0, m - 1) or c in (0, n - 1)) and board[r][c] == "O"]
        for r, c in stack:
            board[r][c] = "S"
        while stack:
            r, c = stack.pop()
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < m and 0 <= y < n and board[x][y] == "O":
                    board[x][y] = "S"
                    stack.append((x, y))
        for row in board:
            for c in range(n):
                row[c] = "O" if row[c] == "S" else "X"
