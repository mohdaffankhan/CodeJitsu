class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        m, n = len(heights), len(heights[0])

        def climb(sources):
            seen = set(sources)
            queue = deque(sources)
            while queue:
                r, c = queue.popleft()
                for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if (0 <= x < m and 0 <= y < n and (x, y) not in seen
                            and heights[x][y] >= heights[r][c]):
                        seen.add((x, y))
                        queue.append((x, y))
            return seen

        pacific = climb([(0, c) for c in range(n)] + [(r, 0) for r in range(1, m)])
        atlantic = climb([(m - 1, c) for c in range(n)] + [(r, n - 1) for r in range(m - 1)])
        return [[r, c] for r, c in pacific & atlantic]
