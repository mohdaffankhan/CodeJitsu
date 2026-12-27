class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        unused = set(wordList)
        if endWord not in unused:
            return 0
        letters = "abcdefghijklmnopqrstuvwxyz"
        queue = deque([(beginWord, 1)])
        unused.discard(beginWord)
        while queue:
            word, steps = queue.popleft()
            for i in range(len(word)):
                prefix, suffix = word[:i], word[i + 1:]
                for ch in letters:
                    candidate = prefix + ch + suffix
                    if candidate in unused:
                        if candidate == endWord:
                            return steps + 1
                        unused.remove(candidate)
                        queue.append((candidate, steps + 1))
        return 0
