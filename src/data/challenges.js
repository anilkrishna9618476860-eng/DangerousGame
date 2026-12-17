// Challenge definitions & actual program execution/validation for ACM PRESENTS – THE GLASS BRIDGE CHALLENGE

export const TOTAL_BRIDGE_ROWS = 10;

export const CHALLENGE_01_PROGRAM_CODE = `function countTallestPanels(heights) {
  const maxHeight = Math.max(...heights);
  let count = 0;
  for (const h of heights) {
    if (h === maxHeight) {
      count++;
    }
  }
  return count;
}`;

export function solveChallenge01(heights) {
  if (!Array.isArray(heights) || heights.length === 0) return null;
  const maxHeight = Math.max(...heights);
  let count = 0;
  for (const h of heights) {
    if (h === maxHeight) {
      count++;
    }
  }
  return count;
}

export const CHALLENGE_02_PROGRAM_CODE = `function diagonalDifference(matrix) {
  let primarySum = 0;
  let secondarySum = 0;
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    primarySum += matrix[i][i];
    secondarySum += matrix[i][n - 1 - i];
  }
  return Math.abs(primarySum - secondarySum);
}`;

export function solveChallenge02(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) return null;
  let primarySum = 0;
  let secondarySum = 0;
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== n) return null;
    primarySum += matrix[i][i];
    secondarySum += matrix[i][n - 1 - i];
  }
  return Math.abs(primarySum - secondarySum);
}

export const CHALLENGE_03_PROGRAM_CODE = `function reverseDoublyLinkedList(head) {
  let curr = head;
  let newHead = null;
  while (curr !== null) {
    const temp = curr.prev;
    curr.prev = curr.next;
    curr.next = temp;
    newHead = curr;
    curr = curr.prev;
  }
  return newHead;
}`;

export function solveChallenge03(values) {
  if (!Array.isArray(values)) return null;
  const nodes = values.map((v) => ({ val: v, prev: null, next: null }));
  for (let i = 0; i < nodes.length; i++) {
    if (i > 0) nodes[i].prev = nodes[i - 1];
    if (i < nodes.length - 1) nodes[i].next = nodes[i + 1];
  }
  let curr = nodes[0] || null;
  let newHead = null;
  while (curr !== null) {
    const temp = curr.prev;
    curr.prev = curr.next;
    curr.next = temp;
    newHead = curr;
    curr = curr.prev;
  }
  const result = [];
  for (let p = newHead; p !== null; p = p.next) {
    result.push(p.val);
  }
  return result;
}

export const CHALLENGE_04_PROGRAM_CODE = `function reverseInGroups(head, m) {
  let curr = head;
  let newHead = null;
  let prevGroupTail = null;
  while (curr !== null) {
    const groupHead = curr;
    let prev = null;
    let count = 0;
    while (curr !== null && count < m) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
      count++;
    }
    if (!newHead) newHead = prev;
    if (prevGroupTail) prevGroupTail.next = prev;
    prevGroupTail = groupHead;
  }
  return newHead;
}`;

export function solveChallenge04(values, m) {
  if (!Array.isArray(values) || typeof m !== 'number' || m <= 0) return null;
  const nodes = values.map((v) => ({ val: v, next: null }));
  for (let i = 0; i < nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  let curr = nodes[0] || null;
  let newHead = null;
  let prevGroupTail = null;
  while (curr !== null) {
    const groupHead = curr;
    let prev = null;
    let count = 0;
    while (curr !== null && count < m) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
      count++;
    }
    if (!newHead) newHead = prev;
    if (prevGroupTail) prevGroupTail.next = prev;
    prevGroupTail = groupHead;
  }
  const result = [];
  for (let p = newHead; p !== null; p = p.next) {
    result.push(p.val);
  }
  return result;
}

export const ROW_1_PROGRAM_CODE = `function countValidGroups(tiles, d, m) {
  let count = 0;
  for (let i = 0; i <= tiles.length - m; i++) {
    let sum = 0;
    for (let j = 0; j < m; j++) {
      sum += tiles[i + j];
    }
    if (sum === d) {
      count++;
    }
  }
  return count;
}`;

export function solveRow1(tiles, d, m) {
  if (!Array.isArray(tiles) || typeof d !== 'number' || typeof m !== 'number' || m <= 0 || m > tiles.length) {
    return null;
  }
  let count = 0;
  for (let i = 0; i <= tiles.length - m; i++) {
    let sum = 0;
    for (let j = 0; j < m; j++) {
      sum += tiles[i + j];
    }
    if (sum === d) {
      count++;
    }
  }
  return count;
}

export const ROW_3_PROGRAM_CODE = `function findValidPairs(panels, target) {
  const result = [];
  let left = 0;
  let right = panels.length - 1;
  while (left < right) {
    const sum = panels[left] + panels[right];
    if (sum === target) {
      result.push([panels[left], panels[right]]);
      left++;
      right--;
    } else if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return result;
}`;

export function solveRow3(panels, target) {
  if (!Array.isArray(panels) || typeof target !== 'number') {
    return null;
  }
  const result = [];
  let left = 0;
  let right = panels.length - 1;
  while (left < right) {
    const sum = panels[left] + panels[right];
    if (sum === target) {
      if (panels[left] < panels[right]) {
        result.push([panels[left], panels[right]]);
      }
      left++;
      right--;
    } else if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return result;
}

export const ROW_4_PROGRAM_CODE = `function applyBridgeOperations(initial, ops) {
  class Node {
    constructor(val) {
      this.val = val;
      this.prev = null;
      this.next = null;
    }
  }
  let head = null;
  let tail = null;
  for (const v of initial) {
    const node = new Node(v);
    if (!head) { head = tail = node; }
    else { tail.next = node; node.prev = tail; tail = node; }
  }
  for (const [type, pos, val] of ops) {
    if (type === 1) {
      const node = new Node(val);
      if (pos === 0) {
        node.next = head;
        if (head) head.prev = node;
        head = node;
      } else {
        let curr = head;
        for (let i = 0; i < pos - 1 && curr; i++) curr = curr.next;
        if (curr) {
          node.next = curr.next;
          node.prev = curr;
          if (curr.next) curr.next.prev = node;
          curr.next = node;
        }
      }
    } else if (type === 2 && head) {
      if (pos === 0) {
        head = head.next;
        if (head) head.prev = null;
      } else {
        let curr = head;
        for (let i = 0; i < pos && curr; i++) curr = curr.next;
        if (curr) {
          if (curr.prev) curr.prev.next = curr.next;
          if (curr.next) curr.next.prev = curr.prev;
        }
      }
    }
  }
  const out = [];
  for (let c = head; c; c = c.next) out.push(c.val);
  return out;
}`;

export function solveRow4(initial, ops) {
  if (!Array.isArray(initial) || !Array.isArray(ops)) return null;
  class Node {
    constructor(val) {
      this.val = val;
      this.prev = null;
      this.next = null;
    }
  }
  let head = null;
  let tail = null;
  for (const v of initial) {
    const node = new Node(v);
    if (!head) {
      head = tail = node;
    } else {
      tail.next = node;
      node.prev = tail;
      tail = node;
    }
  }
  for (const [type, pos, val] of ops) {
    if (type === 1) {
      const node = new Node(val);
      if (pos === 0) {
        node.next = head;
        if (head) head.prev = node;
        head = node;
      } else {
        let curr = head;
        for (let i = 0; i < pos - 1 && curr; i++) curr = curr.next;
        if (curr) {
          node.next = curr.next;
          node.prev = curr;
          if (curr.next) curr.next.prev = node;
          curr.next = node;
        }
      }
    } else if (type === 2 && head) {
      if (pos === 0) {
        head = head.next;
        if (head) head.prev = null;
      } else {
        let curr = head;
        for (let i = 0; i < pos && curr; i++) curr = curr.next;
        if (curr) {
          if (curr.prev) curr.prev.next = curr.next;
          if (curr.next) curr.next.prev = curr.prev;
        }
      }
    }
  }
  const out = [];
  for (let c = head; c; c = c.next) out.push(c.val);
  return out;
}

export const ROW_5_PROGRAM_CODE = `function convertBSTToGreaterTree(root) {
  let runningSum = 0;
  function reverseInorder(node) {
    if (!node) return;
    reverseInorder(node.right);
    runningSum += node.val;
    node.val = runningSum;
    reverseInorder(node.left);
  }
  reverseInorder(root);
  return root;
}`;

export function solveRow5(levelOrder) {
  if (!Array.isArray(levelOrder) || levelOrder.length === 0) return null;
  const nodes = levelOrder.map((v) =>
    v === null || v === undefined ? null : { val: v, left: null, right: null }
  );
  for (let i = 0; i < nodes.length; i++) {
    if (!nodes[i]) continue;
    const leftIdx = 2 * i + 1;
    const rightIdx = 2 * i + 2;
    if (leftIdx < nodes.length) nodes[i].left = nodes[leftIdx];
    if (rightIdx < nodes.length) nodes[i].right = nodes[rightIdx];
  }
  let runningSum = 0;
  function reverseInorder(node) {
    if (!node) return;
    reverseInorder(node.right);
    runningSum += node.val;
    node.val = runningSum;
    reverseInorder(node.left);
  }
  reverseInorder(nodes[0]);
  return nodes.map((n) => (n ? n.val : null));
}

export const CHALLENGE_06_PROGRAM_CODE = `function splitListToParts(head, k) {
  let len = 0;
  for (let c = head; c; c = c.next) len++;
  const base = Math.floor(len / k);
  let extra = len % k;
  const parts = Array(k).fill(null);
  let curr = head;
  for (let i = 0; i < k && curr; i++) {
    parts[i] = curr;
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    for (let j = 1; j < size; j++) curr = curr.next;
    const next = curr.next;
    curr.next = null;
    curr = next;
  }
  return parts;
}`;

export function solveChallenge06(values, k) {
  if (!Array.isArray(values) || typeof k !== 'number' || k <= 0) return null;
  const len = values.length;
  const base = Math.floor(len / k);
  let extra = len % k;
  const parts = [];
  let idx = 0;
  for (let i = 0; i < k; i++) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    parts.push(values.slice(idx, idx + size));
    idx += size;
  }
  return parts;
}

export const ROW_6_PROGRAM_CODE = `function computeTotalArea(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
  const area1 = (ax2 - ax1) * (ay2 - ay1);
  const area2 = (bx2 - bx1) * (by2 - by1);
  const overlapW = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
  const overlapH = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  const overlapArea = overlapW * overlapH;
  return area1 + area2 - overlapArea;
}`;

export function solveRow6(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
  const area1 = (ax2 - ax1) * (ay2 - ay1);
  const area2 = (bx2 - bx1) * (by2 - by1);
  const overlapW = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
  const overlapH = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
  return area1 + area2 - overlapW * overlapH;
}

export const CHALLENGE_07_PROGRAM_CODE = `function mostFriends(requests) {
  const counts = new Map();
  for (const [requesterId, accepterId] of requests) {
    counts.set(requesterId, (counts.get(requesterId) || 0) + 1);
    counts.set(accepterId, (counts.get(accepterId) || 0) + 1);
  }
  let bestId = null;
  let bestNum = -1;
  for (const [id, num] of counts.entries()) {
    if (num > bestNum) {
      bestNum = num;
      bestId = id;
    }
  }
  return { id: bestId, num: bestNum };
}`;

export function solveChallenge07(requests) {
  if (!Array.isArray(requests) || requests.length === 0) return null;
  const counts = new Map();
  for (const [requesterId, accepterId] of requests) {
    counts.set(requesterId, (counts.get(requesterId) || 0) + 1);
    counts.set(accepterId, (counts.get(accepterId) || 0) + 1);
  }
  let bestId = null;
  let bestNum = -1;
  for (const [id, num] of counts.entries()) {
    if (num > bestNum) {
      bestNum = num;
      bestId = id;
    }
  }
  return { id: bestId, num: bestNum };
}

export const ROW_7_PROGRAM_CODE = `function minimumDeletions(word, k) {
  const freqMap = new Map();
  for (const ch of word) {
    freqMap.set(ch, (freqMap.get(ch) || 0) + 1);
  }
  const freqs = Array.from(freqMap.values());
  let minDel = Infinity;
  for (const base of freqs) {
    let deletions = 0;
    for (const f of freqs) {
      if (f < base) deletions += f;
      else if (f > base + k) deletions += f - (base + k);
    }
    minDel = Math.min(minDel, deletions);
  }
  return minDel === Infinity ? 0 : minDel;
}`;

export function solveRow7(word, k) {
  if (typeof word !== 'string' || typeof k !== 'number') return null;
  const freqMap = new Map();
  for (const ch of word) {
    freqMap.set(ch, (freqMap.get(ch) || 0) + 1);
  }
  const freqs = Array.from(freqMap.values());
  let minDel = Infinity;
  for (const base of freqs) {
    let deletions = 0;
    for (const f of freqs) {
      if (f < base) deletions += f;
      else if (f > base + k) deletions += f - (base + k);
    }
    minDel = Math.min(minDel, deletions);
  }
  return minDel === Infinity ? 0 : minDel;
}

export const CHALLENGE_08_PROGRAM_CODE = `function countPermutations(complexity) {
  const MOD = 1000000007n;
  const n = complexity.length;
  for (let i = 1; i < n; i++) {
    if (complexity[i] <= complexity[0]) return 0;
  }
  let ans = 1n;
  for (let i = 2; i < n; i++) {
    ans = (ans * BigInt(i)) % MOD;
  }
  return Number(ans);
}`;

export function solveChallenge08(complexity) {
  if (!Array.isArray(complexity) || complexity.length === 0) return null;
  const MOD = 1000000007n;
  const n = complexity.length;
  for (let i = 1; i < n; i++) {
    if (complexity[i] <= complexity[0]) return 0;
  }
  let ans = 1n;
  for (let i = 2; i < n; i++) {
    ans = (ans * BigInt(i)) % MOD;
  }
  return Number(ans);
}

export const ROW_8_PROGRAM_CODE = `function sumDistance(nums, s, d) {
  const MOD = 1000000007n;
  const pos = nums.map((x, i) => BigInt(x) + BigInt(s[i] === 'R' ? d : -d));
  pos.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  let ans = 0n;
  let prefix = 0n;
  for (let i = 0; i < pos.length; i++) {
    ans = (ans + pos[i] * BigInt(i) - prefix) % MOD;
    prefix += pos[i];
  }
  return Number((ans + MOD) % MOD);
}`;

export function solveRow8(nums, s, d) {
  if (!Array.isArray(nums) || typeof s !== 'string' || typeof d !== 'number') return null;
  const MOD = 1000000007n;
  const pos = nums.map((x, i) => BigInt(x) + BigInt(s[i] === 'R' ? d : -d));
  pos.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  let ans = 0n;
  let prefix = 0n;
  for (let i = 0; i < pos.length; i++) {
    ans = (ans + pos[i] * BigInt(i) - prefix) % MOD;
    prefix += pos[i];
  }
  return Number((ans + MOD) % MOD);
}

export const CHALLENGE_09_PROGRAM_CODE = `function mergeKLists(lists) {
  function mergeTwo(l1, l2) {
    const dummy = { val: 0, next: null };
    let tail = dummy;
    while (l1 && l2) {
      if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
      else { tail.next = l2; l2 = l2.next; }
      tail = tail.next;
    }
    tail.next = l1 || l2;
    return dummy.next;
  }
  if (!lists.length) return null;
  let interval = 1;
  while (interval < lists.length) {
    for (let i = 0; i + interval < lists.length; i += interval * 2) {
      lists[i] = mergeTwo(lists[i], lists[i + interval]);
    }
    interval *= 2;
  }
  return lists[0];
}`;

export function solveChallenge09(lists) {
  if (!Array.isArray(lists)) return null;
  return lists.flat().sort((a, b) => a - b);
}

export const ROW_9_PROGRAM_CODE = `function longestValidParentheses(s) {
  const stack = [-1];
  let maxLen = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop();
      if (stack.length === 0) {
        stack.push(i);
      } else {
        maxLen = Math.max(maxLen, i - stack[stack.length - 1]);
      }
    }
  }
  return maxLen;
}`;

export function solveRow9(s) {
  if (typeof s !== 'string') return null;
  const stack = [-1];
  let maxLen = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop();
      if (stack.length === 0) {
        stack.push(i);
      } else {
        maxLen = Math.max(maxLen, i - stack[stack.length - 1]);
      }
    }
  }
  return maxLen;
}

export const CHALLENGE_10_PROGRAM_CODE = `function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const target = nums[i] - 1;
      [nums[i], nums[target]] = [nums[target], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) {
    if (nums[i] !== i + 1) return i + 1;
  }
  return n + 1;
}`;

export function solveChallenge10(nums) {
  if (!Array.isArray(nums)) return null;
  const arr = [...nums];
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    while (arr[i] > 0 && arr[i] <= n && arr[arr[i] - 1] !== arr[i]) {
      const target = arr[i] - 1;
      [arr[i], arr[target]] = [arr[target], arr[i]];
    }
  }
  for (let i = 0; i < n; i++) {
    if (arr[i] !== i + 1) return i + 1;
  }
  return n + 1;
}

export const ROW_10_PROGRAM_CODE = `function isMatch(s, p) {
  const m = s.length;
  const n = p.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === '*') {
      dp[0][j] = dp[0][j - 1];
    }
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === '*') {
        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
      } else if (p[j - 1] === '?' || p[j - 1] === s[i - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      }
    }
  }
  return dp[m][n];
}`;

export function solveRow10(s, p) {
  if (typeof s !== 'string' || typeof p !== 'string') return null;
  const m = s.length;
  const n = p.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === '*') {
      dp[0][j] = dp[0][j - 1];
    }
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === '*') {
        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
      } else if (p[j - 1] === '?' || p[j - 1] === s[i - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      }
    }
  }
  return dp[m][n];
}

export function buildChallenges() {
  const input = {
    heights: [3, 2, 1, 3],
  };

  // Validate and compute the actual output from the supplied program
  const computedOutput = solveChallenge01(input.heights);
  const wrongOutput = computedOutput !== null ? computedOutput + 1 : null;

  // Randomly assign correct output to left or right panel
  const correctSide = Math.random() < 0.5 ? 'left' : 'right';

  const row1 = {
    rowNumber: 1,
    unlocked: true,
    title: 'CHALLENGE 01 // THE HIGHEST GLASS PANELS',
    difficulty: 'Easy',
    topic: 'Arrays',
    question: `You are standing at the starting point of the Glass Bridge, where multiple glass panels are arranged at different heights.

To reach the next stage, you must identify the tallest glass panels on the bridge. Only panels having the maximum height can activate the next checkpoint.

Your task is to count how many glass panels have the maximum height.`,
    inputDisplay: `heights = [3, 2, 1, 3]`,
    programCode: CHALLENGE_01_PROGRAM_CODE,
    sampleTestCase: `Input: heights = [3, 2, 1, 3]\nExpected Output: ${computedOutput}`,
    computedOutput,
    wrongOutput,
    correctSide,
    leftLabel: computedOutput !== null ? String(correctSide === 'left' ? computedOutput : wrongOutput) : '?',
    rightLabel: computedOutput !== null ? String(correctSide === 'right' ? computedOutput : wrongOutput) : '?',
  };

  // Row 2 challenge (unlocked after completing Row 1)
  const row2Input = {
    matrix: [
      [11, 2, 4],
      [4, 5, 6],
      [10, 8, -12],
    ],
  };
  const row2ComputedOutput = solveChallenge02(row2Input.matrix);
  const row2WrongOutput = row2ComputedOutput !== null ? row2ComputedOutput + 2 : null;
  const row2CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row2 = {
    rowNumber: 2,
    unlocked: false,
    title: 'CHALLENGE 02 // THE DIAGONAL GLASS BRIDGE',
    difficulty: 'Easy',
    topic: '2D Arrays · Matrix',
    question: `You have reached a special section of the Glass Bridge containing a square grid of glass panels.

The bridge has two diagonal paths:

- Primary Diagonal: Panels arranged from the top-left corner to the bottom-right corner.
- Secondary Diagonal: Panels arranged from the top-right corner to the bottom-left corner.

Each glass panel contains a numerical energy value.

To unlock the next stage, calculate the sum of both diagonal paths and find the absolute difference between their sums.`,
    inputDisplay: `matrix = [\n  [11, 2, 4],\n  [4, 5, 6],\n  [10, 8, -12]\n]`,
    programCode: CHALLENGE_02_PROGRAM_CODE,
    sampleTestCase: `Input: matrix = [[11, 2, 4], [4, 5, 6], [10, 8, -12]]\nExpected Output: ${row2ComputedOutput}`,
    computedOutput: row2ComputedOutput,
    wrongOutput: row2WrongOutput,
    correctSide: row2CorrectSide,
    leftLabel: row2ComputedOutput !== null ? String(row2CorrectSide === 'left' ? row2ComputedOutput : row2WrongOutput) : '?',
    rightLabel: row2ComputedOutput !== null ? String(row2CorrectSide === 'right' ? row2ComputedOutput : row2WrongOutput) : '?',
  };

  // Row 3 challenge (unlocked after completing Row 2)
  const row3Input = {
    values: [1, 2, 3, 4, 5],
  };
  const row3ComputedArr = solveChallenge03(row3Input.values);
  const row3ComputedStr = row3ComputedArr !== null ? JSON.stringify(row3ComputedArr) : null;
  const row3WrongStr = row3ComputedArr !== null ? '[5,3,4,2,1]' : null;
  const row3CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row3 = {
    rowNumber: 3,
    unlocked: false,
    title: 'CHALLENGE 03 // REVERSE THE GLASS BRIDGE',
    difficulty: 'Easy',
    topic: 'Doubly Linked List',
    question: `You have reached the sixth stage of the Glass Bridge, where a sequence of glass panels is connected in both forward and backward directions.

However, the bridge's direction has been reversed by its security system.

To unlock the next stage, you must reverse the entire sequence of glass panels by swapping the forward (next) and backward (prev) connections of every node.

Your task is to reverse the doubly linked list in-place and return the new head of the bridge.`,
    inputDisplay: `head = [1, 2, 3, 4, 5]`,
    programCode: CHALLENGE_03_PROGRAM_CODE,
    sampleTestCase: `Input: head = [1, 2, 3, 4, 5]\nExpected Output: ${row3ComputedStr}`,
    computedOutput: row3ComputedStr,
    wrongOutput: row3WrongStr,
    correctSide: row3CorrectSide,
    leftLabel: row3ComputedStr !== null ? (row3CorrectSide === 'left' ? row3ComputedStr : row3WrongStr) : '?',
    rightLabel: row3ComputedStr !== null ? (row3CorrectSide === 'right' ? row3ComputedStr : row3WrongStr) : '?',
  };

  // Row 4 challenge (unlocked after completing Row 3)
  const row4Input = {
    values: [1, 2, 3, 4, 5, 6],
    m: 2,
  };
  const row4ComputedArr = solveChallenge04(row4Input.values, row4Input.m);
  const row4ComputedStr = row4ComputedArr !== null ? JSON.stringify(row4ComputedArr) : null;
  const row4WrongStr = row4ComputedArr !== null ? '[2,1,3,4,6,5]' : null;
  const row4CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row4 = {
    rowNumber: 4,
    unlocked: false,
    title: 'CHALLENGE 04 // THE GROUP REVERSAL BRIDGE',
    difficulty: 'Medium',
    topic: 'Linked List · Pointer Manipulation',
    question: `You have reached the seventh stage of the Glass Bridge, where the glass panels are divided into groups of equal size M.

To unlock the next checkpoint, you must reverse the order of glass panels within each group.

Follow these rules:

- Divide the bridge into groups of M consecutive glass panels, starting from the first panel.
- Reverse the order of panels within each group.
- Maintain the original order of the groups.
- The number of panels is guaranteed to be divisible by M.

Your task is to return the updated linked list after reversing every group.`,
    inputDisplay: `head = [1, 2, 3, 4, 5, 6]\nM = 2`,
    programCode: CHALLENGE_04_PROGRAM_CODE,
    sampleTestCase: `Input: head = [1, 2, 3, 4, 5, 6], M = 2\nExpected Output: ${row4ComputedStr}`,
    computedOutput: row4ComputedStr,
    wrongOutput: row4WrongStr,
    correctSide: row4CorrectSide,
    leftLabel: row4ComputedStr !== null ? (row4CorrectSide === 'left' ? row4ComputedStr : row4WrongStr) : '?',
    rightLabel: row4ComputedStr !== null ? (row4CorrectSide === 'right' ? row4ComputedStr : row4WrongStr) : '?',
  };

  // Row 5 challenge (unlocked after completing Row 4)
  const row5Input = [4, 2, 6, 1, 3, 5, 7];
  const row5ComputedArr = solveRow5(row5Input);
  const row5ComputedStr = row5ComputedArr !== null ? JSON.stringify(row5ComputedArr) : null;
  const row5WrongStr = row5ComputedArr !== null ? '[22,26,13,28,25,18,7]' : null;
  const row5CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row5 = {
    rowNumber: 5,
    unlocked: false,
    title: 'CHALLENGE 05 // THE GREATER GLASS BRIDGE',
    difficulty: 'Medium Level',
    topic: 'Tree – BST',
    question: `You are given a Binary Search Tree (BST) representing a Glass Bridge network.

Each node contains a unique value representing the energy level of a glass panel.

Due to a system upgrade, every panel's value must be replaced with:

Its original value + the sum of all original values greater than it in the BST.

Convert the given BST into a Greater Tree and return its root.

Remember:

- The left subtree contains smaller values.
- The right subtree contains greater values.
- Every node must use the original values when calculating its new value.`,
    inputDisplay: `root = [4, 2, 6, 1, 3, 5, 7]`,
    programCode: ROW_5_PROGRAM_CODE,
    sampleTestCase: `Input: root = [4, 2, 6, 1, 3, 5, 7]\nExpected Output: ${row5ComputedStr}`,
    computedOutput: row5ComputedStr,
    wrongOutput: row5WrongStr,
    correctSide: row5CorrectSide,
    leftLabel: row5ComputedStr !== null ? (row5CorrectSide === 'left' ? row5ComputedStr : row5WrongStr) : '?',
    rightLabel: row5ComputedStr !== null ? (row5CorrectSide === 'right' ? row5ComputedStr : row5WrongStr) : '?',
  };

  // Row 6 challenge (unlocked after completing Row 5)
  const row6Input = { values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], k: 3 };
  const row6ComputedParts = solveChallenge06(row6Input.values, row6Input.k);
  const row6ComputedStr = row6ComputedParts !== null ? JSON.stringify(row6ComputedParts) : null;
  const row6WrongStr = row6ComputedParts !== null ? '[[1,2,3],[4,5,6],[7,8,9,10]]' : null;
  const row6CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row6 = {
    rowNumber: 6,
    unlocked: false,
    title: 'CHALLENGE 06 // DIVIDE THE GLASS BRIDGE',
    difficulty: 'Medium Level',
    topic: 'Linked List – Partitioning',
    question: `You are given a Glass Bridge consisting of a singly linked list with N connected panels and an integer K.

Your task is to divide the bridge into K consecutive sections.

Follow these rules:

1. Every section must contain consecutive panels.
2. The difference in size between any two sections must not exceed 1.
3. Earlier sections must contain more panels than or equal to later sections.
4. If there are not enough panels, some sections can be empty.

Return an array containing the heads of all K sections.`,
    inputDisplay: `head = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\nK = 3`,
    programCode: CHALLENGE_06_PROGRAM_CODE,
    sampleTestCase: `Input: head = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], K = 3\nExpected Output: ${row6ComputedStr}`,
    computedOutput: row6ComputedStr,
    wrongOutput: row6WrongStr,
    correctSide: row6CorrectSide,
    leftLabel: row6ComputedStr !== null ? (row6CorrectSide === 'left' ? row6ComputedStr : row6WrongStr) : '?',
    rightLabel: row6ComputedStr !== null ? (row6CorrectSide === 'right' ? row6ComputedStr : row6WrongStr) : '?',
  };

  // Row 7 challenge (unlocked after completing Row 6)
  const row7Input = {
    requests: [
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ],
  };
  const row7ComputedObj = solveChallenge07(row7Input.requests);
  const row7ComputedStr = row7ComputedObj !== null ? `{id:${row7ComputedObj.id},num:${row7ComputedObj.num}}` : null;
  const row7WrongStr = row7ComputedObj !== null ? '{id:1,num:2}' : null;
  const row7CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row7 = {
    rowNumber: 7,
    unlocked: false,
    title: 'CHALLENGE 07 // THE MOST CONNECTED GLASS BRIDGE',
    question: `Each participant on the Glass Bridge can become friends with other participants when their requests are accepted.

The RequestAccepted table stores the sender ID (requester_id) and receiver ID (accepter_id) of every accepted friendship.

Find the participant who has the highest number of friends and display:

- id – Participant ID.
- num – Total number of friends.

Remember: Friendship is mutual, so both participants must be counted.`,
    inputDisplay: `RequestAccepted =\n[[1, 2], [1, 3], [2, 3], [3, 4]]`,
    programCode: CHALLENGE_07_PROGRAM_CODE,
    sampleTestCase: `Input: [[1, 2], [1, 3], [2, 3], [3, 4]]\nExpected Output: ${row7ComputedStr}`,
    computedOutput: row7ComputedStr,
    wrongOutput: row7WrongStr,
    correctSide: row7CorrectSide,
    leftLabel: row7ComputedStr !== null ? (row7CorrectSide === 'left' ? row7ComputedStr : row7WrongStr) : '?',
    rightLabel: row7ComputedStr !== null ? (row7CorrectSide === 'right' ? row7ComputedStr : row7WrongStr) : '?',
  };

  // Row 8 challenge (unlocked after completing Row 7)
  const row8Input = { complexity: [1, 2, 3] };
  const row8ComputedOutput = solveChallenge08(row8Input.complexity);
  const row8WrongOutput = row8ComputedOutput !== null ? row8ComputedOutput + 2 : null;
  const row8CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row8 = {
    rowNumber: 8,
    unlocked: false,
    title: 'CHALLENGE 08 // THE ROOT PASSWORD OF THE GLASS BRIDGE',
    question: `Inside the Glass Bridge control room, there are n locked computers numbered from 0 to n-1.

Each computer has a password with a given complexity value.

The password of computer 0 is already decrypted and acts as the root password.

To unlock another computer i, you must use an already unlocked computer j satisfying:

- j < i
- complexity[j] < complexity[i]

Find the total number of valid permutations in which all computers can be unlocked, starting with computer 0.

Return the answer modulo 10^9+7.`,
    inputDisplay: `complexity = [1, 2, 3]`,
    programCode: CHALLENGE_08_PROGRAM_CODE,
    sampleTestCase: `Input: complexity = [1, 2, 3]\nExpected Output: ${row8ComputedOutput}`,
    computedOutput: row8ComputedOutput,
    wrongOutput: row8WrongOutput,
    correctSide: row8CorrectSide,
    leftLabel: row8ComputedOutput !== null ? String(row8CorrectSide === 'left' ? row8ComputedOutput : row8WrongOutput) : '?',
    rightLabel: row8ComputedOutput !== null ? String(row8CorrectSide === 'right' ? row8ComputedOutput : row8WrongOutput) : '?',
  };

  // Row 9 challenge (unlocked after completing Row 8)
  const row9Input = {
    lists: [
      [1, 4, 5],
      [1, 3, 4],
      [2, 6],
    ],
  };
  const row9ComputedArr = solveChallenge09(row9Input.lists);
  const row9ComputedStr = row9ComputedArr !== null ? JSON.stringify(row9ComputedArr) : null;
  const row9WrongStr = row9ComputedArr !== null ? '[1,1,2,3,4,5,6]' : null;
  const row9CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row9 = {
    rowNumber: 9,
    unlocked: false,
    title: 'CHALLENGE 09 // THE ULTIMATE GLASS BRIDGE MERGE',
    question: `The Glass Bridge contains k sorted linked lists. Each list represents a sequence of numbered glass panels arranged in ascending order.

Your task is to merge all these linked lists into one single sorted linked list.

Return the head of the merged linked list.`,
    inputDisplay: `lists = [[1, 4, 5], [1, 3, 4], [2, 6]]`,
    programCode: CHALLENGE_09_PROGRAM_CODE,
    sampleTestCase: `Input: lists = [[1, 4, 5], [1, 3, 4], [2, 6]]\nExpected Output: ${row9ComputedStr}`,
    computedOutput: row9ComputedStr,
    wrongOutput: row9WrongStr,
    correctSide: row9CorrectSide,
    leftLabel: row9ComputedStr !== null ? (row9CorrectSide === 'left' ? row9ComputedStr : row9WrongStr) : '?',
    rightLabel: row9ComputedStr !== null ? (row9CorrectSide === 'right' ? row9ComputedStr : row9WrongStr) : '?',
  };

  // Row 10 challenge (unlocked after completing Row 9)
  const row10Input = { nums: [3, 4, -1, 1] };
  const row10ComputedOutput = solveChallenge10(row10Input.nums);
  const row10WrongOutput = row10ComputedOutput !== null ? row10ComputedOutput + 1 : null;
  const row10CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row10 = {
    rowNumber: 10,
    unlocked: false,
    title: 'CHALLENGE 10 // THE MISSING GLASS PANEL NUMBER',
    question: `The Glass Bridge contains an unsorted array nums representing panel numbers.

Some numbers may be negative, zero, or repeated.

Your task is to find the smallest positive integer that is missing from the array.

You must solve the problem with:

- O(N) time complexity.
- O(1) auxiliary space.`,
    inputDisplay: `nums = [3, 4, -1, 1]`,
    programCode: CHALLENGE_10_PROGRAM_CODE,
    sampleTestCase: `Input: nums = [3, 4, -1, 1]\nExpected Output: ${row10ComputedOutput}`,
    computedOutput: row10ComputedOutput,
    wrongOutput: row10WrongOutput,
    correctSide: row10CorrectSide,
    leftLabel: row10ComputedOutput !== null ? String(row10CorrectSide === 'left' ? row10ComputedOutput : row10WrongOutput) : '?',
    rightLabel: row10ComputedOutput !== null ? String(row10CorrectSide === 'right' ? row10ComputedOutput : row10WrongOutput) : '?',
  };

  return [row1, row2, row3, row4, row5, row6, row7, row8, row9, row10];
}
