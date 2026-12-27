class TimeMap {
    unordered_map<string, vector<pair<int, string>>> store;

public:
    TimeMap() {}

    void set(string key, string value, int timestamp) {
        store[key].push_back({timestamp, value});
    }

    string get(string key, int timestamp) {
        auto it = store.find(key);
        if (it == store.end()) return "";
        const auto& versions = it->second;
        auto pos = upper_bound(versions.begin(), versions.end(), timestamp,
                               [](int t, const pair<int, string>& p) { return t < p.first; });
        return pos == versions.begin() ? "" : prev(pos)->second;
    }
};
