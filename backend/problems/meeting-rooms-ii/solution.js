/**
 * @param {number[][]} intervals
 * @return {number}
 */
function minMeetingRooms(intervals) {
    const starts = intervals.map((iv) => iv[0]).sort((a, b) => a - b);
    const ends = intervals.map((iv) => iv[1]).sort((a, b) => a - b);
    let rooms = 0, j = 0;
    for (const s of starts) {
        if (ends[j] <= s) j++;
        else rooms++;
    }
    return rooms;
}
