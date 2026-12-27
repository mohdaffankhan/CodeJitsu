class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        build(new StringBuilder(), 0, 0, n, result);
        return result;
    }

    private void build(StringBuilder sb, int open, int close, int n, List<String> result) {
        if (close == n) {
            result.add(sb.toString());
            return;
        }
        if (open < n) {
            sb.append('(');
            build(sb, open + 1, close, n, result);
            sb.deleteCharAt(sb.length() - 1);
        }
        if (close < open) {
            sb.append(')');
            build(sb, open, close + 1, n, result);
            sb.deleteCharAt(sb.length() - 1);
        }
    }
}
