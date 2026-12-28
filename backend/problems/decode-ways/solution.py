class Solution:
    def numDecodings(self, s: str) -> int:
        prev, cur = 0, 1  # ways for the prefixes of length i - 1 and i
        for i, ch in enumerate(s):
            nxt = cur if ch != "0" else 0
            if i > 0 and (s[i - 1] == "1" or (s[i - 1] == "2" and ch <= "6")):
                nxt += prev
            prev, cur = cur, nxt
        return cur
