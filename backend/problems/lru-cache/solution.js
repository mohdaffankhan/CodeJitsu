class LRUCache {
    /** @param {number} capacity */
    constructor(capacity) {
        this.capacity = capacity;
        this.map = new Map(); // Map keeps insertion order: the first key is the least recent
    }

    /** @param {number} key @return {number} */
    get(key) {
        if (!this.map.has(key)) return -1;
        const value = this.map.get(key);
        this.map.delete(key);
        this.map.set(key, value);
        return value;
    }

    /** @param {number} key @param {number} value */
    put(key, value) {
        this.map.delete(key);
        this.map.set(key, value);
        if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
    }
}
