class Trie {
    struct Node {
        Node* next[26] = {};
        bool end = false;
    };
    Node* root = new Node();

    Node* walk(const string& s) {
        Node* node = root;
        for (char ch : s) {
            node = node->next[ch - 'a'];
            if (!node) return nullptr;
        }
        return node;
    }

public:
    Trie() {}

    void insert(string word) {
        Node* node = root;
        for (char ch : word) {
            int i = ch - 'a';
            if (!node->next[i]) node->next[i] = new Node();
            node = node->next[i];
        }
        node->end = true;
    }

    bool search(string word) {
        Node* node = walk(word);
        return node && node->end;
    }

    bool startsWith(string prefix) {
        return walk(prefix) != nullptr;
    }
};
