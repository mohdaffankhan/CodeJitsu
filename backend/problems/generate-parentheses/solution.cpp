class Solution {
    void build(string& s, int open, int close, int n, vector<string>& result) {
        if (close == n) {
            result.push_back(s);
            return;
        }
        if (open < n) {
            s.push_back('(');
            build(s, open + 1, close, n, result);
            s.pop_back();
        }
        if (close < open) {
            s.push_back(')');
            build(s, open, close + 1, n, result);
            s.pop_back();
        }
    }

public:
    vector<string> generateParenthesis(int n) {
        vector<string> result;
        string s;
        build(s, 0, 0, n, result);
        return result;
    }
};
