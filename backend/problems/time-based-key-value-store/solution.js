class TimeMap {
    constructor() {
        this.history = new Map(); // key -> { times: number[], values: string[] }
    }

    /** @param {string} key @param {string} value @param {number} timestamp */
    set(key, value, timestamp) {
        if (!this.history.has(key)) this.history.set(key, { times: [], values: [] });
        const h = this.history.get(key);
        h.times.push(timestamp);
        h.values.push(value);
    }

    /** @param {string} key @param {number} timestamp @return {string} */
    get(key, timestamp) {
        const h = this.history.get(key);
        if (!h) return "";
        // first index with time > timestamp
        let lo = 0, hi = h.times.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (h.times[mid] <= timestamp) lo = mid + 1;
            else hi = mid;
        }
        return lo === 0 ? "" : h.values[lo - 1];
    }
}
