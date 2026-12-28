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


def balanced_shape(rng, h):
    """A random height-balanced tree of height exactly h."""
    if h == 0:
        return None
    if h == 1:
        return Node()
    r = rng.random()
    lh, rh = (h - 1, h - 1) if r < 0.3 else (h - 1, h - 2) if r < 0.65 else (h - 2, h - 1)
    return Node(0, balanced_shape(rng, lh), balanced_shape(rng, rh))


def check(node):
    if node is None:
        return 0
    a, b = check(node.left), check(node.right)
    if a < 0 or b < 0 or abs(a - b) > 1:
        return -1
    return 1 + max(a, b)


def sized_balanced(rng, h, lo, hi):
    while True:
        root = balanced_shape(rng, h)
        if lo <= len(bfs_nodes(root)) <= hi:
            return fill_random(rng, root, -10**4, 10**4)


def unbalanced_deep(rng, h, lo, hi):
    """A balanced tree with a 2-node tail added under one deep leaf, so only a deep node is off."""
    while True:
        root = sized_balanced(rng, h, lo, hi)
        leaves = [x for x in bfs_nodes(root) if not x.left and not x.right]
        leaf = rng.choice(leaves)
        leaf.left = Node(rng.randint(-10**4, 10**4), None, Node(rng.randint(-10**4, 10**4)))
        if check(root) < 0 and check(root.left) >= 0 or check(root) < 0 and check(root.right) >= 0:
            return root


def generate():
    rng = random.Random(23)
    tests = [
        [[1]],
        [[1, 2]],
        [[1, 2, None, 3]],
        [[1, 2, 2, 3, None, None, 3, 4, None, None, 4]],
        [[1, 2, 3, 4, 5, None, 6, 7]],
    ]
    tests.append([encode(sized_balanced(rng, 14, 1500, 5000))])
    tests.append([encode(sized_balanced(rng, 9, 60, 500))])
    tests.append([encode(unbalanced_deep(rng, 14, 1500, 4990))])
    tests.append([encode(unbalanced_deep(rng, 6, 20, 60))])
    tests.append([encode(fill_random(rng, path_shape(60, lambda i: i % 2), -10**4, 10**4))])
    for t in tests:
        assert len([v for v in t[0] if v is not None]) <= 5000
    return tests
