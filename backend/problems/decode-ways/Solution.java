class Solution {
    public int numDecodings(String s) {
        int prev = 0, cur = 1;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            int next = ch != '0' ? cur : 0;
            if (i > 0) {
                char before = s.charAt(i - 1);
                if (before == '1' || (before == '2' && ch <= '6')) next += prev;
            }
            prev = cur;
            cur = next;
        }
        return cur;
    }
}
