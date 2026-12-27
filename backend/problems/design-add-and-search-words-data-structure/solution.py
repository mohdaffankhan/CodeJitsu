class WordDictionary:

    def __init__(self):
        self.root = {}

    def addWord(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def search(self, word: str) -> bool:
        def match(node, i):
            if i == len(word):
                return "$" in node
            ch = word[i]
            if ch != ".":
                return ch in node and match(node[ch], i + 1)
            return any(key != "$" and match(child, i + 1) for key, child in node.items())

        return match(self.root, 0)
