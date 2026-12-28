class Solution {
    public int ladderLength(String beginWord, String endWord, String[] wordList) {
        Set<String> unused = new HashSet<>(Arrays.asList(wordList));
        if (!unused.contains(endWord)) return 0;
        unused.remove(beginWord);
        ArrayDeque<String> queue = new ArrayDeque<>();
        queue.add(beginWord);
        int steps = 1;
        while (!queue.isEmpty()) {
            for (int size = queue.size(); size > 0; size--) {
                char[] word = queue.poll().toCharArray();
                for (int i = 0; i < word.length; i++) {
                    char original = word[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        if (ch == original) continue;
                        word[i] = ch;
                        String candidate = new String(word);
                        if (unused.remove(candidate)) {
                            if (candidate.equals(endWord)) return steps + 1;
                            queue.add(candidate);
                        }
                    }
                    word[i] = original;
                }
            }
            steps++;
        }
        return 0;
    }
}
