class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> graph(n + 1);
        for (auto& t : times) graph[t[0]].push_back({t[1], t[2]});
        vector<int> dist(n + 1, -1);
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
        heap.push({0, k});
        int reached = 0, answer = 0;
        while (!heap.empty()) {
            auto [d, node] = heap.top();
            heap.pop();
            if (dist[node] != -1) continue;
            dist[node] = d;
            reached++;
            answer = max(answer, d);
            for (auto [next, w] : graph[node]) {
                if (dist[next] == -1) heap.push({d + w, next});
            }
        }
        return reached == n ? answer : -1;
    }
};
