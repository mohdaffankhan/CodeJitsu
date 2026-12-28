class Solution {
    public boolean checkInclusion(String s1, String s2) {
        int m = s1.length();
        if (m > s2.length()) return false;
        int[] need = new int[26], window = new int[26];
        for (int i = 0; i < m; i++) need[s1.charAt(i) - 'a']++;
        for (int i = 0; i < s2.length(); i++) {
            window[s2.charAt(i) - 'a']++;
            if (i >= m) window[s2.charAt(i - m) - 'a']--;
            if (i >= m - 1 && Arrays.equals(window, need)) return true;
        }
        return false;
    }
}
