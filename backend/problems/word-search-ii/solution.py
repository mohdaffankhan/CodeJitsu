class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        root = {}
        for w in words:
            node = root
            for ch in w:
                node = node.setdefault(ch, {})
            node["$"] = w

        m, n = len(board), len(board[0])
        found = []

        def dfs(r, c, parent):
            ch = board[r][c]
            node = parent.get(ch)
            if node is None:
                return
            word = node.pop("$", None)
            if word is not None:
                found.append(word)
            board[r][c] = "#"
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < m and 0 <= y < n and board[x][y] != "#":
                    dfs(x, y, node)
            board[r][c] = ch
            if not node:
                del parent[ch]

        for r in range(m):
            for c in range(n):
                dfs(r, c, root)
        return found
