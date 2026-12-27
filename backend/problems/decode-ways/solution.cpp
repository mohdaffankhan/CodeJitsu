class Solution {
public:
    int numDecodings(string s) {
        long long prev = 0, cur = 1;
        for (size_t i = 0; i < s.size(); i++) {
            long long next = s[i] != '0' ? cur : 0;
            if (i > 0 && (s[i - 1] == '1' || (s[i - 1] == '2' && s[i] <= '6'))) next += prev;
            prev = cur;
            cur = next;
        }
        return (int) cur;
    }
};
