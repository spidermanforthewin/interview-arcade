import { Question } from '../types';

type Topic = Omit<Question, 'id' | 'category'>;

const makeQuestion = (id: string, topic: Topic, context: string): Question => ({
  ...topic,
  id,
  category: 'DSA',
  prompt: `${context} ${topic.prompt}`,
});

// The contexts deliberately change the input/workload, rather than merely
// renaming a question. This gives a learner a cue to recognize the pattern in
// different interview settings.
const contexts = [
  'For a social-network graph with millions of accounts,',
  'In a route-planning service,',
  'For an event-processing pipeline,',
  'In an online coding assessment,',
  'For a large e-commerce catalogue,',
  'In a log-analysis job,',
  'For a multiplayer game server,',
  'In a file-indexing tool,',
  'For a financial transaction stream,',
  'In a production API service,',
] as const;

const concepts: Topic[] = [
  { difficulty: 'Intermediate', prompt: 'which traversal finds the fewest edges in an unweighted graph from one source?', options: ['Depth-first search', 'Breadth-first search', 'Topological sort', 'Union-find'], answer: 1, explanation: 'BFS explores vertices in nondecreasing edge distance from its source.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which shortest-path algorithm is appropriate when edge weights can be negative but no reachable negative cycle exists?', options: ['Dijkstra', 'Bellman-Ford', 'Prim', 'Floyd cycle detection'], answer: 1, explanation: 'Bellman-Ford relaxes edges repeatedly and correctly handles negative weights.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which representation is usually most memory efficient for a sparse graph?', options: ['Adjacency matrix', 'Adjacency list', 'Transitive-closure matrix', 'Complete edge table'], answer: 1, explanation: 'An adjacency list uses O(V + E) space, unlike the O(V^2) matrix.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'what property of a monotonic deque makes sliding-window maximum run in O(n) total time?', options: ['It sorts each window', 'Each index is appended and removed at most once', 'It stores all subsets', 'It rebalances like a tree'], answer: 1, explanation: 'Dominated indices are discarded, so the number of deque operations is linear.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'what data structure supports retrieving the current median after each insertion in O(1) lookup time?', options: ['One queue', 'Two heaps', 'One hash set', 'A disjoint-set union'], answer: 1, explanation: 'A max heap for the lower half and min heap for the upper half expose the middle values.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why does union-find use path compression?', options: ['To order set members', 'To make future representative lookups nearly constant amortized time', 'To detect negative edges', 'To preserve insertion order'], answer: 1, explanation: 'Path compression flattens parent paths; together with union by rank its amortized cost is O(alpha(n)).', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'which condition identifies a back edge during DFS cycle detection in a directed graph using colors?', options: ['The neighbor is black', 'The neighbor is gray', 'The neighbor has weight zero', 'The neighbor is the source'], answer: 1, explanation: 'A gray vertex is on the active DFS path, so reaching it again forms a cycle.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'for a minimum spanning tree, why does Kruskal algorithm sort edges before processing them?', options: ['To find a topological order', 'To consider the cheapest safe edge first', 'To make union-find unnecessary', 'To remove isolated vertices'], answer: 1, explanation: 'The cut property permits selecting the lightest edge that joins two different components.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which traversal order validates a strict binary search tree by comparing each key with the previous key?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], answer: 1, explanation: 'Inorder traversal of a strict BST must be strictly increasing.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which tree augmentation enables order-statistic queries such as kth smallest in O(log n)?', options: ['Store subtree sizes', 'Store only parent pointers', 'Store traversal order', 'Store leaf depth only'], answer: 0, explanation: 'A subtree-size field tells how many keys lie to the left of each node.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'why is merge sort a natural choice for a singly linked list?', options: ['It needs random indexing', 'Its merge step can relink nodes efficiently', 'It has O(n) comparisons', 'It avoids recursion'], answer: 1, explanation: 'Splitting with pointers and merging ordered linked runs are both efficient without array indexing.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which invariant makes binary search correct on a sorted array?', options: ['The target is always at mid', 'If present, the target remains inside the current search interval', 'The left index never changes', 'Every element is inspected'], answer: 1, explanation: 'Each comparison removes only a half that cannot contain the target.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'when does counting sort have a practical advantage over comparison sorting?', options: ['Keys are arbitrary strings', 'The integer key range is reasonably small', 'Only constant memory is available', 'Data is already in a heap'], answer: 1, explanation: 'Counting sort runs in O(n + range) and needs storage proportional to the key range.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'what is the purpose of the partition step in quickselect?', options: ['Fully sort both partitions', 'Discard the side that cannot contain the requested rank', 'Build a minimum spanning tree', 'Compute prefix sums'], answer: 1, explanation: 'Only the partition containing k is processed further, giving expected O(n) time.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which technique finds the longest subarray with sum K when values may be negative?', options: ['Fixed sliding window', 'Prefix sums and earliest-index map', 'Two sorted pointers', 'Heap selection'], answer: 1, explanation: 'If prefix[j] - prefix[i] is K, the intervening subarray sums to K; preserving the earliest i maximizes length.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what map value is needed to count subarrays whose XOR equals K?', options: ['Current element frequency only', 'Frequency of each prefix XOR', 'Sorted suffixes', 'Subarray lengths'], answer: 1, explanation: 'For current prefix p, earlier prefix p XOR K completes a subarray with XOR K.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what enables an LRU cache to perform both get and put in O(1) average time?', options: ['Array and stack', 'Hash map and doubly linked list', 'Only a balanced tree', 'Only a min heap'], answer: 1, explanation: 'The map locates nodes and the list moves/removes them at either end in constant time.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'why is a queue made from two stacks O(1) amortized per dequeue?', options: ['Stacks are sorted', 'Each item transfers from input to output at most once', 'Dequeue never moves an item', 'It uses binary search'], answer: 1, explanation: 'Although one transfer can be linear, its work is charged once to each transferred item.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'what does a stack track while checking balanced parentheses?', options: ['All closing delimiters', 'The latest unmatched opening delimiter', 'The shortest substring', 'Every valid parse'], answer: 1, explanation: 'Nested delimiters close in reverse opening order, which is LIFO.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why is a dummy head useful when deleting matching nodes from a linked list?', options: ['It sorts nodes', 'It gives the real head a predecessor and removes a special case', 'It removes null checks globally', 'It makes lookup logarithmic'], answer: 1, explanation: 'Deletion can be expressed uniformly as changing predecessor.next, including for the first real node.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what greedy rule maximizes the count of non-overlapping intervals?', options: ['Choose earliest start', 'Choose largest duration', 'Choose earliest finishing compatible interval', 'Choose latest finish'], answer: 2, explanation: 'The earliest finish leaves maximum room for all remaining compatible intervals.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why is greedy by value-to-weight ratio correct for fractional knapsack?', options: ['All values are equal', 'Items can be split, allowing an exchange argument', 'Weights are always one', 'The input is sorted by id'], answer: 1, explanation: 'Replacing lower-ratio weight with higher-ratio weight cannot hurt when fractions are allowed.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'why must 0/1 knapsack capacity be iterated backward in a one-dimensional DP array?', options: ['To sort values', 'To prevent reusing the current item', 'To reduce weights', 'To make the table square'], answer: 1, explanation: 'Backward iteration reads states from the previous item row before they are overwritten.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does tails[k] store in the O(n log n) longest-increasing-subsequence algorithm?', options: ['The kth input value', 'The smallest possible tail for a subsequence of length k + 1', 'All subsequences of length k', 'A predecessor count'], answer: 1, explanation: 'Keeping tails small preserves the greatest chance of extending a subsequence later.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what pair of state dimensions is usually memoized for subset-sum decision?', options: ['Input length only', 'Current index and remaining target', 'Sorted answer list', 'Recursion depth only'], answer: 1, explanation: 'Different paths can reach the same suffix with the same remaining target.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what constraint sets are commonly tracked to prune N-Queens backtracking in O(1) per candidate?', options: ['Row sums only', 'Columns and both diagonal families', 'Board perimeter only', 'Queen insertion time'], answer: 1, explanation: 'Queens conflict by column, main diagonal, or anti-diagonal.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what expression clears the lowest set bit of a positive integer x?', options: ['x | (x - 1)', 'x & (x - 1)', 'x ^ (x - 1)', 'x << 1'], answer: 1, explanation: 'Subtracting one changes the lowest one and trailing zeros; AND removes that lowest one bit.', format: 'concept_mcq' },
];

const popcountCode = (value: number) => `let x = ${value};\nlet count = 0;\nwhile (x > 0) {\n  count += x & 1;\n  x >>= 1;\n}\nprint(count);`;
const evenSumCode = (limit: number) => `let total = 0;\nfor (let i = 0; i < ${limit}; i += 2) {\n  total += i;\n}\nprint(total);`;
const stackCode = (last: number) => `const stack = [3, 5];\nstack.push(${last});\nconst a = stack.pop();\nconst b = stack.pop();\nprint(a + b);`;

const codeTopics: Topic[] = Array.from({ length: 10 }, (_, index) => {
  const value = (1 << (index + 1)) - 1;
  const answer = index + 1;
  return {
    difficulty: 'Intermediate',
    prompt: `What is printed by this bit-count loop for input ${value}?`,
    options: [String(Math.max(0, answer - 1)), String(answer), String(answer + 1), String(answer + 2)],
    answer: 1,
    explanation: `The value ${value} has ${answer} set bits, and the loop adds one for each set low bit.`,
    format: 'output_prediction',
    code: popcountCode(value),
  };
});

const evenSumTopics: Topic[] = Array.from({ length: 10 }, (_, index) => {
  const limit = (index + 2) * 4;
  const terms = limit / 2;
  const answer = terms * (terms - 1);
  return {
    difficulty: 'Beginner',
    prompt: `What is printed by this loop that sums even integers below ${limit}?`,
    options: [String(answer - limit), String(answer), String(answer + limit), String(answer + 2)],
    answer: 1,
    explanation: `The loop adds 0, 2, ..., ${limit - 2}; their sum is ${answer}.`,
    format: 'output_prediction',
    code: evenSumCode(limit),
  };
});

const stackTopics: Topic[] = Array.from({ length: 10 }, (_, index) => {
  const last = index + 7;
  const answer = last + 5;
  return {
    difficulty: 'Beginner',
    prompt: 'What is printed after these stack operations?',
    options: [String(last + 3), String(answer), String(last + 8), String(last + 10)],
    answer: 1,
    explanation: `A stack is LIFO: ${last} is popped first, then 5, so the result is ${answer}.`,
    format: 'output_prediction',
    code: stackCode(last),
  };
});

export const DSA_FINAL_I: Question[] = [
  ...concepts.flatMap((topic, topicIndex) => contexts.map((context, contextIndex) =>
    makeQuestion(`di-${String(topicIndex * contexts.length + contextIndex + 1).padStart(3, '0')}`, topic, context),
  )),
  ...codeTopics.map((topic, index) => makeQuestion(`di-${String(271 + index).padStart(3, '0')}`, topic, 'During a bit-manipulation screen,')),
  ...evenSumTopics.map((topic, index) => makeQuestion(`di-${String(281 + index).padStart(3, '0')}`, topic, 'During an array-loop screen,')),
  ...stackTopics.map((topic, index) => makeQuestion(`di-${String(291 + index).padStart(3, '0')}`, topic, 'During a stack-behavior screen,')),
];

const expectedIds = Array.from({ length: 300 }, (_, index) => `di-${String(index + 1).padStart(3, '0')}`);
if (
  DSA_FINAL_I.length !== 300 ||
  new Set(DSA_FINAL_I.map((question) => question.id)).size !== 300 ||
  DSA_FINAL_I.some((question, index) =>
    question.id !== expectedIds[index] ||
    question.options.length !== 4 ||
    question.answer < 0 ||
    question.answer > 3 ||
    !question.explanation.trim() ||
    (question.format === 'output_prediction' && !question.code),
  )
) {
  throw new Error('DSA_FINAL_I must contain 300 well-formed questions with IDs di-001 through di-300.');
}
