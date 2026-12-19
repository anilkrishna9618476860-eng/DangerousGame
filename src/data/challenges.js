// Challenge definitions & actual program execution/validation for ACM PRESENTS – THE GLASS BRIDGE CHALLENGE

export const TOTAL_BRIDGE_ROWS = 10;

export const CHALLENGE_01_PROGRAM_CODE = `function caesarCipher(s, k) {
  const shift = k % 26;
  let result = '';
  for (const ch of s) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
    } else {
      result += ch;
    }
  }
  return result;
}`;

export function solveChallenge01(s, k) {
  if (typeof s !== 'string' || typeof k !== 'number') return null;
  const shift = ((k % 26) + 26) % 26;
  let result = '';
  for (const ch of s) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
    } else {
      result += ch;
    }
  }
  return result;
}

export const CHALLENGE_02_PROGRAM_CODE = `function deleteDuplicates(head) {
  let curr = head;
  while (curr !== null && curr.next !== null) {
    if (curr.val === curr.next.val) {
      curr.next = curr.next.next;
    } else {
      curr = curr.next;
    }
  }
  return head;
}`;

export function solveChallenge02(values) {
  if (!Array.isArray(values)) return null;
  const result = [];
  for (const v of values) {
    if (result.length === 0 || result[result.length - 1] !== v) {
      result.push(v);
    }
  }
  return result;
}

export const CHALLENGE_03_PROGRAM_CODE = `function detectCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let ptr = head;
      let idx = 0;
      while (ptr !== slow) {
        ptr = ptr.next;
        slow = slow.next;
        idx++;
      }
      return idx;
    }
  }
  return -1;
}`;

export function solveChallenge03(values, pos) {
  if (!Array.isArray(values) || values.length === 0) return -1;
  if (typeof pos !== 'number' || pos < 0 || pos >= values.length) return -1;
  return pos;
}

export const CHALLENGE_04_PROGRAM_CODE = `function isNumber(s) {
  return /^[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?$/.test(s);
}`;

export function solveChallenge04(s) {
  if (typeof s !== 'string') return null;
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s);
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

export const CHALLENGE_05_PROGRAM_CODE = `class MyCalendar {
  constructor() {
    this.events = [];
  }
  book(startTime, endTime) {
    for (const [s, e] of this.events) {
      if (startTime < e && endTime > s) {
        return false;
      }
    }
    this.events.push([startTime, endTime]);
    return true;
  }
}`;

export function solveChallenge05(bookings) {
  if (!Array.isArray(bookings)) return null;
  const events = [];
  return bookings.map(([startTime, endTime]) => {
    for (const [s, e] of events) {
      if (startTime < e && endTime > s) return false;
    }
    events.push([startTime, endTime]);
    return true;
  });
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

export const CHALLENGE_07_PROGRAM_CODE = `function stringHash(s, k) {
  let result = '';
  for (let i = 0; i < s.length; i += k) {
    let sum = 0;
    for (let j = i; j < i + k; j++) {
      sum += s.charCodeAt(j) - 97;
    }
    result += String.fromCharCode((sum % 26) + 97);
  }
  return result;
}`;

export function solveChallenge07(s, k) {
  if (typeof s !== 'string' || typeof k !== 'number' || k <= 0 || s.length % k !== 0) {
    return null;
  }
  let result = '';
  for (let i = 0; i < s.length; i += k) {
    let sum = 0;
    for (let j = i; j < i + k; j++) {
      sum += s.charCodeAt(j) - 97;
    }
    result += String.fromCharCode((sum % 26) + 97);
  }
  return result;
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

export const CHALLENGE_08_PROGRAM_CODE = `function bulbSwitch(n) {
  return Math.floor(Math.sqrt(n));
}`;

export function solveChallenge08(n) {
  if (typeof n !== 'number' || n < 0) return null;
  return Math.floor(Math.sqrt(n));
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
    s: 'middle-Outz',
    k: 2,
  };

  // Validate and compute the actual output from the supplied program
  const computedOutput = solveChallenge01(input.s, input.k);
  const wrongOutput = computedOutput !== null ? 'okffng-Qwwb' : null;

  // Randomly assign correct output to left or right panel
  const correctSide = Math.random() < 0.5 ? 'left' : 'right';

  const row1 = {
    rowNumber: 1,
    unlocked: true,
    title: 'CHALLENGE 01 // THE ENCRYPTED GLASS CODE',
    difficulty: 'Easy',
    topic: 'Strings · Character Manipulation',
    question: `You have reached the fourth stage of the Glass Bridge, where the next safe path is protected by an encrypted message.

To unlock the bridge, you must decrypt the message using a special alphabet rotation system.

Each alphabet letter is shifted forward by k positions to generate the encrypted message. If a letter moves beyond z, it continues again from a.

- Uppercase letters must remain uppercase.
- Lowercase letters must remain lowercase.
- Numbers, symbols and special characters must remain unchanged.

Your task is to encrypt the given message and reveal the correct code to unlock the next glass panel.`,
    inputDisplay: `s = "middle-Outz"\nk = 2`,
    programCode: CHALLENGE_01_PROGRAM_CODE,
    sampleTestCase: `Input: s = "middle-Outz", k = 2\nExpected Output: ${computedOutput}`,
    computedOutput,
    wrongOutput,
    correctSide,
    leftLabel: computedOutput !== null ? String(correctSide === 'left' ? computedOutput : wrongOutput) : '?',
    rightLabel: computedOutput !== null ? String(correctSide === 'right' ? computedOutput : wrongOutput) : '?',
  };

  // Row 2 challenge (unlocked after completing Row 1)
  const row2Input = {
    values: [1, 1, 2, 3, 3],
  };
  const row2ComputedArr = solveChallenge02(row2Input.values);
  const row2ComputedStr = row2ComputedArr !== null ? JSON.stringify(row2ComputedArr) : null;
  const row2WrongStr = row2ComputedArr !== null ? '[1,1,2,3]' : null;
  const row2CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row2 = {
    rowNumber: 2,
    unlocked: false,
    title: 'CHALLENGE 02 // THE DUPLICATE GLASS CODES',
    difficulty: 'Easy',
    topic: 'Linked List',
    question: `You have reached the fifth stage of the Glass Bridge, where each glass panel contains a numerical code arranged in sorted order.

Some panels contain duplicate codes, which may confuse the bridge's security system.

Your task is to remove all duplicate codes so that each value appears only once, while maintaining the sorted order of the remaining panels.

Return the updated linked list to unlock the next stage.`,
    inputDisplay: `head = [1, 1, 2, 3, 3]`,
    programCode: CHALLENGE_02_PROGRAM_CODE,
    sampleTestCase: `Input: head = [1, 1, 2, 3, 3]\nExpected Output: ${row2ComputedStr}`,
    computedOutput: row2ComputedStr,
    wrongOutput: row2WrongStr,
    correctSide: row2CorrectSide,
    leftLabel: row2ComputedStr !== null ? (row2CorrectSide === 'left' ? row2ComputedStr : row2WrongStr) : '?',
    rightLabel: row2ComputedStr !== null ? (row2CorrectSide === 'right' ? row2ComputedStr : row2WrongStr) : '?',
  };

  // Row 3 challenge (unlocked after completing Row 2)
  const row3Input = {
    values: [3, 2, 0, -4],
    pos: 1,
  };
  const row3ComputedOutput = solveChallenge03(row3Input.values, row3Input.pos);
  const row3WrongOutput = row3ComputedOutput !== null ? row3ComputedOutput + 1 : null;
  const row3CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row3 = {
    rowNumber: 3,
    unlocked: false,
    title: 'CHALLENGE 03 // FIND THE CYCLE ENTRANCE',
    question: `You are crossing a Glass Bridge consisting of N connected panels. Each panel points to the next panel.

Due to a system error, the last panel may point back to an earlier panel or even to itself, creating a cycle in the bridge.

Your task is to identify the 0-based index of the panel where the cycle begins.

- If a cycle exists, return its starting index.
- If no cycle exists, return -1.`,
    inputDisplay: `head = [3, 2, 0, -4]\npos = 1`,
    programCode: CHALLENGE_03_PROGRAM_CODE,
    sampleTestCase: `Input: head = [3, 2, 0, -4], pos = 1\nExpected Output: ${row3ComputedOutput}`,
    computedOutput: row3ComputedOutput,
    wrongOutput: row3WrongOutput,
    correctSide: row3CorrectSide,
    leftLabel: row3ComputedOutput !== null ? String(row3CorrectSide === 'left' ? row3ComputedOutput : row3WrongOutput) : '?',
    rightLabel: row3ComputedOutput !== null ? String(row3CorrectSide === 'right' ? row3ComputedOutput : row3WrongOutput) : '?',
  };

  // Row 4 challenge (unlocked after completing Row 3)
  const row4Input = { s: '2e10' };
  const row4ComputedOutput = solveChallenge04(row4Input.s);
  const row4WrongOutput = row4ComputedOutput !== null ? !row4ComputedOutput : null;
  const row4CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row4 = {
    rowNumber: 4,
    unlocked: false,
    title: 'CHALLENGE 04 // THE VALID GLASS BRIDGE CODE',
    question: `A participant must enter a numeric access code to unlock the Glass Bridge.

The code is valid only if it follows the required number format. It may contain:

- An optional + or - sign.
- Digits.
- An optional decimal point.
- An optional exponent (e or E) followed by an integer.

Return true if the complete string is a valid number; otherwise, return false.`,
    inputDisplay: `s = "2e10"`,
    programCode: CHALLENGE_04_PROGRAM_CODE,
    sampleTestCase: `Input: s = "2e10"\nExpected Output: ${row4ComputedOutput}`,
    computedOutput: row4ComputedOutput,
    wrongOutput: row4WrongOutput,
    correctSide: row4CorrectSide,
    leftLabel: row4ComputedOutput !== null ? String(row4CorrectSide === 'left' ? row4ComputedOutput : row4WrongOutput) : '?',
    rightLabel: row4ComputedOutput !== null ? String(row4CorrectSide === 'right' ? row4ComputedOutput : row4WrongOutput) : '?',
  };

  // Row 5 challenge (unlocked after completing Row 4)
  const row5Input = { bookings: [[10, 20], [15, 25], [20, 30]] };
  const row5ComputedArr = solveChallenge05(row5Input.bookings);
  const row5ComputedStr = row5ComputedArr !== null ? JSON.stringify(row5ComputedArr) : null;
  const row5WrongStr = row5ComputedArr !== null ? '[true,false,false]' : null;
  const row5CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row5 = {
    rowNumber: 5,
    unlocked: false,
    title: 'CHALLENGE 05 // THE SAFE GLASS BRIDGE RESERVATIONS',
    difficulty: 'Medium Level',
    topic: 'Intervals – Scheduling',
    question: `You are managing reservations for a Glass Bridge adventure.

Each reservation occupies a time interval [startTime, endTime).

A new reservation can be accepted only if it does not overlap with any existing reservation.

Two reservations are considered overlapping if they share at least one moment.

Your task is to implement the MyCalendar class:

- MyCalendar() – Initializes the reservation system.
- book(startTime, endTime) – Returns true if the reservation can be accepted without overlapping another reservation. Otherwise, returns false and rejects it.

Important: If one reservation ends exactly when another begins, both are allowed.`,
    inputDisplay: `bookings = [[10, 20], [15, 25], [20, 30]]`,
    programCode: CHALLENGE_05_PROGRAM_CODE,
    sampleTestCase: `Input: [[10, 20], [15, 25], [20, 30]]\nExpected Output: ${row5ComputedStr}`,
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
  const row7Input = { s: 'abcd', k: 2 };
  const row7ComputedOutput = solveChallenge07(row7Input.s, row7Input.k);
  const row7WrongOutput = row7ComputedOutput !== null ? 'cf' : null;
  const row7CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row7 = {
    rowNumber: 7,
    unlocked: false,
    title: 'CHALLENGE 07 // THE GLASS BRIDGE HASH CODE',
    question: `To unlock the next section of the Glass Bridge, participants must generate a secret hash code.

You are given a lowercase string s of length n and an integer k, where n is divisible by k.

Divide the string into consecutive substrings of length k. For each substring:

1. Convert every character into its alphabet index (a = 0, b = 1, ..., z = 25).
2. Calculate the sum of these values.
3. Find the remainder when the sum is divided by 26.
4. Convert the remainder back into a lowercase character.
5. Append that character to the result.

Return the final hash string to unlock the bridge.`,
    inputDisplay: `s = "abcd"\nk = 2`,
    programCode: CHALLENGE_07_PROGRAM_CODE,
    sampleTestCase: `Input: s = "abcd", k = 2\nExpected Output: "${row7ComputedOutput}"`,
    computedOutput: row7ComputedOutput,
    wrongOutput: row7WrongOutput,
    correctSide: row7CorrectSide,
    leftLabel: row7ComputedOutput !== null ? (row7CorrectSide === 'left' ? row7ComputedOutput : row7WrongOutput) : '?',
    rightLabel: row7ComputedOutput !== null ? (row7CorrectSide === 'right' ? row7ComputedOutput : row7WrongOutput) : '?',
  };

  // Row 8 challenge (unlocked after completing Row 7)
  const row8Input = { n: 10 };
  const row8ComputedOutput = solveChallenge08(row8Input.n);
  const row8WrongOutput = row8ComputedOutput !== null ? row8ComputedOutput + 1 : null;
  const row8CorrectSide = Math.random() < 0.5 ? 'left' : 'right';

  const row8 = {
    rowNumber: 8,
    unlocked: false,
    title: 'CHALLENGE 08 // THE TOGGLE GLASS BULBS',
    question: `There are n bulbs on the Glass Bridge, initially switched OFF.

The following operations are performed:

1. In round 1, turn ON every bulb.
2. In round 2, toggle every second bulb.
3. In round 3, toggle every third bulb.
4. Continue this process until round n, toggling every i-th bulb in round i.

A toggle means:

- If the bulb is OFF, turn it ON.
- If the bulb is ON, turn it OFF.

Find the number of bulbs that remain ON after all n rounds.`,
    inputDisplay: `n = 10`,
    programCode: CHALLENGE_08_PROGRAM_CODE,
    sampleTestCase: `Input: n = 10\nExpected Output: ${row8ComputedOutput}`,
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
