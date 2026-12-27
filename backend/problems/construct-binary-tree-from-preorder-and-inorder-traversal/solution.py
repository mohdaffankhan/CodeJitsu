class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        nxt = 0

        def build(lo, hi):
            nonlocal nxt
            if lo > hi:
                return None
            root = TreeNode(preorder[nxt])
            nxt += 1
            mid = pos[root.val]
            root.left = build(lo, mid - 1)
            root.right = build(mid + 1, hi)
            return root

        return build(0, len(inorder) - 1)
