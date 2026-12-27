class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        int[] sorted = candidates.clone();
        Arrays.sort(sorted);
        List<List<Integer>> result = new ArrayList<>();
        build(sorted, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void build(int[] c, int start, int remaining, List<Integer> current, List<List<Integer>> result) {
        if (remaining == 0) {
            result.add(new ArrayList<>(current));
            return;
        }
        for (int i = start; i < c.length && c[i] <= remaining; i++) {
            current.add(c[i]);
            build(c, i, remaining - c[i], current, result);
            current.remove(current.size() - 1);
        }
    }
}
