class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        n = len(points)
        INF = float("inf")
        best = [INF] * n
        in_tree = [False] * n
        best[0] = 0
        total = 0
        for _ in range(n):
            u, cost = -1, INF
            for i in range(n):
                if not in_tree[i] and best[i] < cost:
                    u, cost = i, best[i]
            in_tree[u] = True
            total += cost
            ux, uy = points[u]
            for v in range(n):
                if not in_tree[v]:
                    d = abs(ux - points[v][0]) + abs(uy - points[v][1])
                    if d < best[v]:
                        best[v] = d
        return total
