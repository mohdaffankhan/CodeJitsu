class Solution {
    struct Node {
        Node* next[26] = {};
        int children = 0;
        string word;
        bool hasWord = false;
    };

    vector<string> found;

    void dfs(vector<vector<char>>& board, int r, int c, Node* parent) {
        if (r < 0 || c < 0 || r >= (int) board.size() || c >= (int) board[0].size()) return;
        char ch = board[r][c];
        if (ch == '#') return;
        Node* node = parent->next[ch - 'a'];
        if (!node) return;
        if (node->hasWord) {
            found.push_back(node->word);
            node->hasWord = false;
        }
        board[r][c] = '#';
        dfs(board, r + 1, c, node);
        dfs(board, r - 1, c, node);
        dfs(board, r, c + 1, node);
        dfs(board, r, c - 1, node);
        board[r][c] = ch;
        if (node->children == 0 && !node->hasWord) {
            parent->next[ch - 'a'] = nullptr;
            parent->children--;
        }
    }

public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        Node* root = new Node();
        for (const string& w : words) {
            Node* node = root;
            for (char ch : w) {
                int i = ch - 'a';
                if (!node->next[i]) {
                    node->next[i] = new Node();
                    node->children++;
                }
                node = node->next[i];
            }
            node->word = w;
            node->hasWord = true;
        }
        for (int r = 0; r < (int) board.size(); r++)
            for (int c = 0; c < (int) board[0].size(); c++) dfs(board, r, c, root);
        return found;
    }
};
