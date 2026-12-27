class LRUCache {
    int capacity;
    list<pair<int, int>> order; // front = most recently used
    unordered_map<int, list<pair<int, int>>::iterator> pos;

public:
    LRUCache(int capacity) : capacity(capacity) {}

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        order.splice(order.begin(), order, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = value;
            order.splice(order.begin(), order, it->second);
            return;
        }
        order.emplace_front(key, value);
        pos[key] = order.begin();
        if ((int) pos.size() > capacity) {
            pos.erase(order.back().first);
            order.pop_back();
        }
    }
};
