class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int counts[26] = {};
        for (char t : tasks) counts[t - 'A']++;
        int maxCount = *max_element(counts, counts + 26);
        int tied = count(counts, counts + 26, maxCount);
        return max((int) tasks.size(), (maxCount - 1) * (n + 1) + tied);
    }
};
