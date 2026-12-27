/**
 * @param {TreeNode} root
 * @return {number}
 */
function maxPathSum(root) {
    let best = root.val;
    const gain = (node) => {
        if (node === null) return 0;
        const left = Math.max(0, gain(node.left));
        const right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right);
        return node.val + Math.max(left, right);
    };
    gain(root);
    return best;
}
