class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] counts = new int[26];
        for (char t : tasks) counts[t - 'A']++;
        int maxCount = 0, tied = 0;
        for (int c : counts) {
            if (c > maxCount) {
                maxCount = c;
                tied = 1;
            } else if (c == maxCount) {
                tied++;
            }
        }
        return Math.max(tasks.length, (maxCount - 1) * (n + 1) + tied);
    }
}
