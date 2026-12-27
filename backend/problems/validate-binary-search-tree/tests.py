import random
from collections import deque


class Node:
    __slots__ = ("val", "left", "right")

    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right


def encode(root):
    """Level-order array with None for missing children, trailing Nones trimmed."""
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        q.append(node.left)
        q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out


def decode(a):
    if not a:
        return None
    root = Node(a[0])
    q, i = deque([root]), 1
    while q and i < len(a):
        node = q.popleft()
        if i < len(a) and a[i] is not None:
            node.left = Node(a[i])
            q.append(node.left)
        i += 1
        if i < len(a) and a[i] is not None:
            node.right = Node(a[i])
            q.append(node.right)
        i += 1
    return root


def random_shape(rng, n):
    """Random tree shape with n nodes: each new node fills a uniformly random free slot (depth ~ O(log n))."""
    if n == 0:
        return None
    root = Node()
    slots = [(root, 0), (root, 1)]
    for _ in range(n - 1):
        i = rng.randrange(len(slots))
        slots[i], slots[-1] = slots[-1], slots[i]
        parent, side = slots.pop()
        child = Node()
        if side == 0:
            parent.left = child
        else:
            parent.right = child
        slots.append((child, 0))
        slots.append((child, 1))
    return root


def path_shape(n, sides):
    """A single downward path of n nodes; sides(i) gives 0 (left) or 1 (right) for step i."""
    root = node = Node()
    for i in range(n - 1):
        child = Node()
        if sides(i) == 0:
            node.left = child
        else:
            node.right = child
        node = child
    return root


def bfs_nodes(root):
    out, q = [], deque([root] if root else [])
    while q:
        node = q.popleft()
        out.append(node)
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    return out


def inorder_nodes(root):
    out, stack, node = [], [], root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node)
        node = node.right
    return out


def height(root):
    """Number of nodes on the longest root-to-leaf path (iterative)."""
    best, stack = 0, [(root, 1)] if root else []
    while stack:
        node, d = stack.pop()
        best = max(best, d)
        for c in (node.left, node.right):
            if c:
                stack.append((c, d + 1))
    return best


def fill_random(rng, root, lo, hi):
    for node in bfs_nodes(root):
        node.val = rng.randint(lo, hi)
    return root


def fill_bst(rng, root, lo, hi):
    """Assign distinct values in [lo, hi] in sorted in-order, giving a valid BST."""
    nodes = inorder_nodes(root)
    vals = sorted(rng.sample(range(lo, hi + 1), len(nodes)))
    for node, v in zip(nodes, vals):
        node.val = v
    return root

INT_MIN, INT_MAX = -2**31, 2**31 - 1


def big_bst(rng, n):
    return fill_bst(rng, random_shape(rng, n), INT_MIN, INT_MAX)


def far_successor(nodes):
    """Index i whose in-order successor is a deep descendant (not its direct child)."""
    return [i for i in range(len(nodes) - 1) if nodes[i].right is not None and nodes[i].right is not nodes[i + 1]]


def generate():
    rng = random.Random(29)
    tests = [
        [[1, 1]],
        [[2147483647]],
        [[-2147483648, None, 2147483647]],
        [[-2147483648, -2147483648]],
        [[3, 1, 5, 0, 2, 4, 6, None, None, None, 3]],
        [[10, 5, 15, None, None, 6, 20]],
    ]
    tests.append([encode(big_bst(rng, 10000))])
    # Swap two in-order neighbours that are far apart in the tree: every parent/child pair still looks fine.
    root = big_bst(rng, 10000)
    nodes = inorder_nodes(root)
    i = rng.choice(far_successor(nodes))
    nodes[i].val, nodes[i + 1].val = nodes[i + 1].val, nodes[i].val
    tests.append([encode(root)])
    # A single duplicate value deep in the tree.
    root = big_bst(rng, 8000)
    nodes = inorder_nodes(root)
    i = rng.choice(far_successor(nodes))
    nodes[i + 1].val = nodes[i].val
    tests.append([encode(root)])
    # A long zigzag BST that is valid.
    tests.append([encode(fill_bst(rng, path_shape(800, lambda i: rng.randint(0, 1)), INT_MIN, INT_MAX))])
    return tests
