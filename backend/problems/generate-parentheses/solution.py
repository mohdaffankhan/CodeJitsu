class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        result = []
        path = []

        def build(open_used, close_used):
            if close_used == n:
                result.append("".join(path))
                return
            if open_used < n:
                path.append("(")
                build(open_used + 1, close_used)
                path.pop()
            if close_used < open_used:
                path.append(")")
                build(open_used, close_used + 1)
                path.pop()

        build(0, 0)
        return result
