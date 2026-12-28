/**
 * @param {number[][]} times
 * @param {number} n
 * @param {number} k
 * @return {number}
 */
function networkDelayTime(times, n, k) {
    const graph = Array.from({ length: n + 1 }, () => []);
    for (const [u, v, w] of times) graph[u].push([v, w]);
    const dist = new Array(n + 1).fill(-1);
    const heap = new MinPriorityQueue((entry) => entry[0]);
    heap.enqueue([0, k]);
    let reached = 0, answer = 0;
    while (!heap.isEmpty()) {
        const [d, node] = heap.dequeue();
        if (dist[node] !== -1) continue;
        dist[node] = d;
        reached++;
        answer = Math.max(answer, d);
        for (const [next, w] of graph[node]) {
            if (dist[next] === -1) heap.enqueue([d + w, next]);
        }
    }
    return reached === n ? answer : -1;
}
