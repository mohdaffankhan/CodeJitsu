class Solution {
public:
    int characterReplacement(string s, int k) {
        int counts[26] = {0};
        int left = 0, maxCount = 0;
        for (int right = 0; right < (int) s.size(); right++) {
            maxCount = max(maxCount, ++counts[s[right] - 'A']);
            if (right - left + 1 - maxCount > k) {
                counts[s[left] - 'A']--;
                left++;
            }
        }
        return (int) s.size() - left;
    }
};
