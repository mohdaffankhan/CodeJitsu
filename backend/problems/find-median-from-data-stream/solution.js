class MedianFinder {
    constructor() {
        this.low = new MaxPriorityQueue();  // provided by the judge, like LeetCode
        this.high = new MinPriorityQueue();
    }

    /** @param {number} num */
    addNum(num) {
        this.low.enqueue(num);
        this.high.enqueue(this.low.dequeue());
        if (this.high.size() > this.low.size()) this.low.enqueue(this.high.dequeue());
    }

    /** @return {number} */
    findMedian() {
        if (this.low.size() > this.high.size()) return this.low.front();
        return (this.low.front() + this.high.front()) / 2;
    }
}
