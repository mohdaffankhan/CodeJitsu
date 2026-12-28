class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> unused(wordList.begin(), wordList.end());
        if (!unused.count(endWord)) return 0;
        unused.erase(beginWord);
        queue<string> q;
        q.push(beginWord);
        int steps = 1;
        while (!q.empty()) {
            for (int size = q.size(); size > 0; size--) {
                string word = q.front();
                q.pop();
                for (size_t i = 0; i < word.size(); i++) {
                    char original = word[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        if (ch == original) continue;
                        word[i] = ch;
                        if (unused.erase(word)) {
                            if (word == endWord) return steps + 1;
                            q.push(word);
                        }
                    }
                    word[i] = original;
                }
            }
            steps++;
        }
        return 0;
    }
};
