/**
 * @param {number} numCourses
 * @param {number[][]} prerequisites
 * @return {boolean}
 */
function canFinish(numCourses, prerequisites) {
    const graph = Array.from({ length: numCourses }, () => []);
    const indegree = new Array(numCourses).fill(0);
    for (const [course, pre] of prerequisites) {
        graph[pre].push(course);
        indegree[course]++;
    }
    const queue = [];
    for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) queue.push(i);
    let taken = 0;
    for (let head = 0; head < queue.length; head++) {
        taken++;
        for (const next of graph[queue[head]]) {
            if (--indegree[next] === 0) queue.push(next);
        }
    }
    return taken === numCourses;
}
