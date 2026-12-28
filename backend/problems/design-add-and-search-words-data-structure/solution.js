class WordDictionary {
    constructor() {
        this.root = { children: new Map(), end: false };
    }

    /** @param {string} word */
    addWord(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false });
            node = node.children.get(ch);
        }
        node.end = true;
    }

    /** @param {string} word @return {boolean} */
    search(word) {
        const match = (node, i) => {
            if (i === word.length) return node.end;
            const ch = word[i];
            if (ch !== ".") {
                const child = node.children.get(ch);
                return child !== undefined && match(child, i + 1);
            }
            for (const child of node.children.values()) if (match(child, i + 1)) return true;
            return false;
        };
        return match(this.root, 0);
    }
}
