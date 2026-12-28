class WordDictionary {
    struct Node {
        Node* next[26] = {};
        bool end = false;
    };
    Node* root = new Node();

    bool match(Node* node, const string& word, int i) {
        if (i == (int) word.size()) return node->end;
        char ch = word[i];
        if (ch != '.') {
            Node* child = node->next[ch - 'a'];
            return child && match(child, word, i + 1);
        }
        for (Node* child : node->next)
            if (child && match(child, word, i + 1)) return true;
        return false;
    }

public:
    WordDictionary() {}

    void addWord(string word) {
        Node* node = root;
        for (char ch : word) {
            int i = ch - 'a';
            if (!node->next[i]) node->next[i] = new Node();
            node = node->next[i];
        }
        node->end = true;
    }

    bool search(string word) {
        return match(root, word, 0);
    }
};
