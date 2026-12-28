class Solution {
    private int[][] heights;
    private int m, n;

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        this.heights = heights;
        m = heights.length;
        n = heights[0].length;
        boolean[][] pacific = new boolean[m][n], atlantic = new boolean[m][n];
        for (int c = 0; c < n; c++) {
            climb(0, c, pacific);
            climb(m - 1, c, atlantic);
        }
        for (int r = 0; r < m; r++) {
            climb(r, 0, pacific);
            climb(r, n - 1, atlantic);
        }
        List<List<Integer>> result = new ArrayList<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (pacific[r][c] && atlantic[r][c]) result.add(Arrays.asList(r, c));
        return result;
    }

    private void climb(int sr, int sc, boolean[][] seen) {
        if (seen[sr][sc]) return;
        seen[sr][sc] = true;
        ArrayDeque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[] {sr, sc});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!stack.isEmpty()) {
            int[] cell = stack.pop();
            for (int[] d : dirs) {
                int x = cell[0] + d[0], y = cell[1] + d[1];
                if (x >= 0 && x < m && y >= 0 && y < n && !seen[x][y] && heights[x][y] >= heights[cell[0]][cell[1]]) {
                    seen[x][y] = true;
                    stack.push(new int[] {x, y});
                }
            }
        }
    }
}
