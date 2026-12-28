/**
 * @param {number[][]} points
 * @param {number} k
 * @return {number[][]}
 */
function kClosest(points, k) {
    const dist = ([x, y]) => x * x + y * y;
    const heap = new MaxPriorityQueue(dist);
    for (const p of points) {
        heap.enqueue(p);
        if (heap.size() > k) heap.dequeue();
    }
    const result = [];
    while (!heap.isEmpty()) result.push(heap.dequeue());
    return result;
}
