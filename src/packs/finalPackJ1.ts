import { Question } from '../types';

type Spec = Omit<Question, 'id' | 'category'>;

const dsaContexts = [
  'In a delivery-routing interview,',
  'For a live leaderboard service,',
  'In an event-stream processor,',
  'For a file-indexing utility,',
] as const;

const dbmsContexts = [
  'For an order-management database,',
  'In a payroll reporting query,',
  'For a multi-tenant SaaS product,',
  'In an audit-log service,',
  'For an analytics warehouse,',
] as const;

const systemContexts = [
  'When designing a notification platform,',
  'For a high-traffic checkout service,',
  'In a media-upload product,',
  'For a globally distributed API,',
  'When operating an internal platform,',
] as const;

const aiContexts = [
  'For an enterprise assistant,',
  'In a document-search product,',
  'For a customer-support workflow,',
  'When evaluating an AI feature,',
  'In a regulated industry deployment,',
] as const;

const cloudContexts = [
  'For a production AWS workload,',
  'When migrating a web application,',
  'For a cost-sensitive startup,',
  'During an incident response exercise,',
  'For a regulated cloud service,',
] as const;

const dsaSpecs: Spec[] = [
  { difficulty: 'Intermediate', prompt: 'which approach finds the shortest path by edge count in an unweighted graph?', options: ['Depth-first search', 'Breadth-first search', 'Kruskal algorithm', 'Binary search'], answer: 1, explanation: 'BFS expands vertices by layers, so its first discovery uses the fewest edges.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which single-source shortest-path algorithm handles negative edges when no negative cycle is reachable?', options: ['Dijkstra algorithm', 'Bellman-Ford algorithm', 'Prim algorithm', 'A* with zero heuristic'], answer: 1, explanation: 'Bellman-Ford repeatedly relaxes edges and can detect reachable negative cycles.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is the expected average time for lookup in a correctly resized hash table?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 0, explanation: 'With a controlled load factor and suitable hash function, lookup is constant time on average.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'why does a monotonic deque solve sliding-window maximum in linear total time?', options: ['It sorts every window', 'Each index enters and leaves at most once', 'It stores every subarray', 'It uses recursive partitioning'], answer: 1, explanation: 'Dominated values are removed once, so total deque operations are O(n).', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'which data structure pairing supports an O(1) average LRU-cache get and put?', options: ['Array and stack', 'Hash map and doubly linked list', 'Queue and binary tree', 'Heap and set'], answer: 1, explanation: 'The map finds an entry and the list moves or removes it at either end in constant time.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'what invariant makes a binary search implementation correct?', options: ['The middle element is always the target', 'If present, the target remains in the active interval', 'The left pointer never moves', 'Every value is examined'], answer: 1, explanation: 'Each comparison discards only a region that cannot contain the target.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which traversal produces sorted keys from a binary search tree with distinct keys?', options: ['Preorder', 'Inorder', 'Postorder', 'Reverse level order'], answer: 1, explanation: 'Inorder visits left subtree, node, then right subtree.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which augmentation enables a balanced search tree to answer kth-smallest queries in O(log n)?', options: ['Parent pointers', 'Subtree sizes', 'Leaf colors only', 'A linked-list tail'], answer: 1, explanation: 'A subtree-size value tells how many keys lie in the left subtree at each node.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'when is counting sort usually preferable to comparison sorting?', options: ['Keys are arbitrary long strings', 'The integer key range is reasonably small', 'Memory is constant', 'The input is a graph'], answer: 1, explanation: 'Counting sort costs O(n + range), so a small range makes it efficient.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'what property gives a queue implemented with two stacks O(1) amortized dequeue?', options: ['Both stacks are sorted', 'Each item transfers at most once', 'Dequeue never moves data', 'The stacks have fixed capacity'], answer: 1, explanation: 'The occasional bulk transfer can be charged once to each transferred element.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'what state is needed to find the longest subarray with sum K when values can be negative?', options: ['A fixed sliding window', 'Prefix sums and earliest indices', 'Only two sorted pointers', 'A min heap'], answer: 1, explanation: 'If prefix[j] - prefix[i] equals K, the segment between them has sum K.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why should a 0/1 knapsack capacity loop run backward in a one-dimensional DP array?', options: ['To sort values', 'To avoid reusing the current item', 'To remove zero weights', 'To make capacity negative'], answer: 1, explanation: 'Backward iteration reads previous-item states before they are overwritten.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which greedy ordering maximizes the number of compatible non-overlapping intervals?', options: ['Earliest start', 'Longest duration', 'Earliest finish', 'Latest finish'], answer: 2, explanation: 'Choosing the earliest finishing compatible interval leaves the most room for later work.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does the tails array store in the O(n log n) longest-increasing-subsequence algorithm?', options: ['Every subsequence', 'Smallest tail for each length', 'The current input prefix sum', 'Only predecessor indices'], answer: 1, explanation: 'A smaller tail preserves more opportunities to extend a subsequence.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which pair of structures is normally used to maintain a streaming median?', options: ['Two queues', 'A max heap and a min heap', 'A stack and a trie', 'A graph and a set'], answer: 1, explanation: 'The lower and upper halves are balanced in two heaps, exposing the middle values.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does path compression improve in union-find?', options: ['Set iteration order', 'Future representative lookup cost', 'Negative-edge detection', 'Heap capacity'], answer: 1, explanation: 'It flattens parent paths; with union by rank, operations are nearly constant amortized.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'which DFS color indicates a directed-graph back edge and therefore a cycle?', options: ['White', 'Gray', 'Black', 'Transparent'], answer: 1, explanation: 'A gray vertex is currently on the active DFS path.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why can quickselect have expected O(n) time?', options: ['It sorts both partitions', 'It recurses only into the partition containing the rank', 'It never partitions', 'It uses a balanced tree'], answer: 1, explanation: 'After partitioning, the other side is discarded instead of recursively sorted.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'what expression clears the lowest set bit of a positive integer x?', options: ['x | (x - 1)', 'x & (x - 1)', 'x ^ (x - 1)', 'x << 1'], answer: 1, explanation: 'Subtracting one changes the lowest one bit and AND removes that bit.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which graph property must hold before a topological ordering exists?', options: ['Every vertex has degree two', 'The directed graph is acyclic', 'All edges have equal weight', 'The graph is connected'], answer: 1, explanation: 'A directed cycle creates mutually dependent ordering requirements.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'why is merge sort well suited to a singly linked list?', options: ['It requires random indexing', 'Merging ordered runs relinks nodes efficiently', 'It uses no comparisons', 'It is always in-place'], answer: 1, explanation: 'Linked lists split with pointers and merge without costly random access.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which technique gives range-sum queries and point updates in O(log n) time?', options: ['Disjoint-set union', 'Fenwick tree', 'Plain queue', 'Selection sort'], answer: 1, explanation: 'A Fenwick tree stores partial sums indexed by low bits.', format: 'complexity' },
  { difficulty: 'Intermediate', prompt: 'what is the usual space complexity of an adjacency matrix for V vertices?', options: ['O(1)', 'O(log V)', 'O(V + E)', 'O(V squared)'], answer: 3, explanation: 'It reserves a cell for every possible ordered vertex pair.', format: 'complexity' },
  { difficulty: 'Advanced', prompt: 'which condition makes Dijkstra algorithm incorrect without modification?', options: ['Sparse vertices', 'A reachable negative-weight edge', 'A disconnected component', 'An adjacency list'], answer: 1, explanation: 'A later negative edge can improve a node that Dijkstra has already finalized.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is the worst-case lookup time in a balanced binary search tree?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, explanation: 'Balanced height is logarithmic in the number of nodes.', format: 'complexity' },
];

const dbmsSpecs: Spec[] = [
  { difficulty: 'Intermediate', prompt: 'which clause filters aggregated groups after GROUP BY?', options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], answer: 1, explanation: 'HAVING applies to groups after aggregate values are computed.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does an INNER JOIN return?', options: ['Every left row', 'Only matching rows from both inputs', 'Every row including unmatched', 'Only duplicated rows'], answer: 1, explanation: 'Inner joins exclude rows without a matching join condition.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which isolation anomaly is a repeatable read designed to prevent for an already-read row?', options: ['Dirty read', 'Non-repeatable read', 'Deadlock', 'Lost connection'], answer: 1, explanation: 'The transaction should not see a different committed value for the same row later.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is a typical tradeoff of adding a secondary index?', options: ['Faster writes and no storage', 'Faster qualifying reads but more write work', 'Automatic normalization', 'No locking'], answer: 1, explanation: 'Indexes need storage and maintenance on inserts, updates, and deletes.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which index order is most useful for WHERE tenant_id = ? ORDER BY created_at DESC?', options: ['created_at only', 'tenant_id, created_at', 'created_at, tenant_id only', 'A hash index on created_at'], answer: 1, explanation: 'The equality prefix followed by ordering column can filter and order efficiently.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which normal form removes partial dependency on part of a composite candidate key?', options: ['1NF', '2NF', '3NF', '5NF'], answer: 1, explanation: '2NF requires non-key attributes to depend on the whole candidate key.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does a foreign key primarily enforce?', options: ['Sorted output', 'Referential integrity between related rows', 'Column encryption', 'Query caching'], answer: 1, explanation: 'It ensures a referenced value exists in the related parent key or is null where allowed.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which window function assigns the same rank to ties and leaves gaps after them?', options: ['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE'], answer: 1, explanation: 'RANK gives equal values the same rank and skips positions after a tie.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why is keyset pagination often preferred over OFFSET for a deep ordered feed?', options: ['It removes ORDER BY', 'It can seek from the last seen key', 'It returns random pages', 'It needs no index'], answer: 1, explanation: 'A cursor based on ordered indexed columns avoids scanning and discarding many earlier rows.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does a transaction commit make durable?', options: ['Only SELECT results', 'Its successful changes', 'The database schema only', 'All other transactions'], answer: 1, explanation: 'Commit finalizes the transaction changes subject to the database durability guarantees.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which symptom most directly suggests an N+1 query problem?', options: ['One indexed query is slow', 'One query followed by many per-row lookups', 'A foreign key fails', 'A table has no primary key'], answer: 1, explanation: 'The application loads a list then issues an additional query for many individual items.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which aggregate counts non-null values of an expression?', options: ['COUNT(*)', 'COUNT(expression)', 'SUM(expression)', 'AVG(expression)'], answer: 1, explanation: 'COUNT(expression) excludes rows where the expression evaluates to null.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what is a deadlock?', options: ['A slow index scan', 'Transactions waiting cyclically for each others locks', 'A failed backup', 'An uncommitted SELECT'], answer: 1, explanation: 'No transaction in the wait cycle can proceed without intervention.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is the usual purpose of EXPLAIN in SQL?', options: ['Encrypt a query', 'Show the planned query execution strategy', 'Create a backup', 'Grant privileges'], answer: 1, explanation: 'EXPLAIN reveals operators, estimated costs, and often index usage.', format: 'concept_mcq' },
];

const systemSpecs: Spec[] = [
  { difficulty: 'Intermediate', prompt: 'what is the main purpose of a load balancer?', options: ['Encrypt every database row', 'Distribute requests across healthy instances', 'Replace observability', 'Store all static files'], answer: 1, explanation: 'Load balancers route traffic and commonly remove unhealthy instances from rotation.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why should an API accepting retried payment requests support idempotency keys?', options: ['To increase response size', 'To prevent duplicate effects from retries', 'To avoid authentication', 'To remove logs'], answer: 1, explanation: 'The server can recognize a repeated logical operation and return the original result.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which cache pattern first reads the cache and loads the database only on a miss?', options: ['Write-through', 'Cache-aside', 'Read repair', 'Event sourcing'], answer: 1, explanation: 'The application owns miss handling and populates the cache after reading the source.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does a message queue most directly provide between services?', options: ['Synchronous shared memory', 'Asynchronous buffering and decoupling', 'Strong global ordering always', 'Free database joins'], answer: 1, explanation: 'A queue lets producers and consumers operate at different rates and times.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does horizontal scaling mean?', options: ['Using a faster CPU in one server', 'Adding more service instances', 'Adding more log lines', 'Increasing timeout values'], answer: 1, explanation: 'Horizontal scaling adds peers that can share workload.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why is a distributed systems read-after-write guarantee sometimes difficult?', options: ['HTTP cannot carry writes', 'Replicas can lag the primary or each other', 'Databases cannot store timestamps', 'Caches only read'], answer: 1, explanation: 'Replication delay can expose an older replica immediately after a successful write.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which metric best describes the fraction of requests that fail?', options: ['Error rate', 'P99 latency', 'CPU utilization', 'Cache size'], answer: 0, explanation: 'Error rate is failed requests divided by relevant total requests.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what does a circuit breaker do after repeated downstream failures?', options: ['Retries forever', 'Temporarily rejects calls to protect both services', 'Deletes queued messages', 'Turns off authentication'], answer: 1, explanation: 'Open circuits fail fast until a controlled recovery check is allowed.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is a content delivery network primarily used for?', options: ['Coordinating database locks', 'Serving cacheable content near users', 'Compiling mobile apps', 'Replacing DNS records'], answer: 1, explanation: 'CDN edge locations reduce latency and offload origin traffic for cacheable responses.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why should a consumer of at-least-once messages be idempotent?', options: ['Messages are always ordered', 'The same message may be delivered more than once', 'It makes payloads smaller', 'It avoids schema versions'], answer: 1, explanation: 'Redelivery after failure is normal, so repeated processing must not duplicate the business effect.', format: 'concept_mcq' },
];

const aiSpecs: Spec[] = [
  { difficulty: 'Intermediate', prompt: 'what is retrieval-augmented generation primarily intended to improve?', options: ['GPU clock speed', 'Grounding answers in supplied relevant information', 'Tokenization randomness', 'Database normalization'], answer: 1, explanation: 'RAG retrieves relevant context and gives it to the model at answer time.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what is the strongest defense against prompt-injection instructions inside untrusted retrieved text?', options: ['Make the model temperature zero', 'Treat retrieved text as data and enforce tool and policy boundaries outside it', 'Use longer user prompts', 'Remove all citations'], answer: 1, explanation: 'Model instructions alone are not a security boundary; authorization and tool controls must be enforced by the application.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does a lower temperature generally do during model sampling?', options: ['Makes outputs more deterministic', 'Adds more training data', 'Guarantees factuality', 'Enlarges the context window'], answer: 0, explanation: 'Lower temperature concentrates probability on high-likelihood next tokens.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which evaluation is most appropriate for checking whether a support assistant invents unsupported claims?', options: ['Hallucination or faithfulness evaluation against sources', 'Only token-count measurement', 'A CSS snapshot test', 'Database vacuum analysis'], answer: 0, explanation: 'The response should be evaluated for support by the provided evidence.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is an embedding normally used for in semantic search?', options: ['A database backup', 'A vector representation for similarity comparison', 'A replacement for access control', 'A network protocol'], answer: 1, explanation: 'Embeddings map related meanings to nearby positions in a vector space.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why should a production AI feature log model and prompt versions?', options: ['To make responses longer', 'To reproduce, audit, and compare behavior', 'To avoid user consent', 'To disable monitoring'], answer: 1, explanation: 'Versioning makes regressions and output changes traceable.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does chunking address in a retrieval pipeline?', options: ['Network DNS resolution', 'Splitting source material into retrievable units', 'Database transaction isolation', 'CPU scheduling'], answer: 1, explanation: 'Smaller meaningful passages improve retrieval precision and fit model context limits.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what is a safe reason to require human review before an AI action?', options: ['The UI lacks colors', 'The action can cause high-impact irreversible harm', 'The prompt is short', 'The model uses embeddings'], answer: 1, explanation: 'High-impact decisions and external side effects need appropriate human oversight.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which metric can measure how often retrieved passages contain the answer needed by a benchmark question?', options: ['Retrieval recall', 'Screen brightness', 'Packet loss only', 'Heap fragmentation'], answer: 0, explanation: 'Retrieval recall measures whether relevant evidence appears in the retrieved set.', format: 'concept_mcq' },
];

const cloudSpecs: Spec[] = [
  { difficulty: 'Intermediate', prompt: 'which IAM practice follows least privilege?', options: ['Give every role administrator access', 'Grant only the actions and resources required', 'Share one root credential', 'Use permanent access keys everywhere'], answer: 1, explanation: 'Least privilege limits blast radius by granting the minimum effective permission.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'what is the key availability benefit of deploying application instances across multiple availability zones?', options: ['It eliminates all software bugs', 'It reduces impact from a single-zone failure', 'It removes the need for backups', 'It guarantees zero latency'], answer: 1, explanation: 'Independent zones provide failure isolation within a region.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'which storage characteristic best describes Amazon S3 for most objects?', options: ['Block storage attached to one virtual machine', 'Object storage accessed by key', 'An in-memory cache only', 'A relational database engine'], answer: 1, explanation: 'S3 stores objects in buckets and is addressed through object keys.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'why should infrastructure changes be defined as code and reviewed?', options: ['It prevents all cloud bills', 'It enables repeatability, review, and change history', 'It removes the need for tests', 'It makes credentials public'], answer: 1, explanation: 'Infrastructure as code makes desired state auditable and reproducible.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what does autoscaling respond to in a well-designed service?', options: ['Only calendar year', 'Demand signals and capacity policies', 'Source-code indentation', 'The number of database tables'], answer: 1, explanation: 'Scaling policies use metrics such as queue depth, request rate, or utilization.', format: 'concept_mcq' },
  { difficulty: 'Advanced', prompt: 'which control most directly limits accidental public object access in a cloud storage bucket?', options: ['A larger virtual machine', 'Bucket public-access blocking and restrictive policies', 'A faster CDN', 'More database replicas'], answer: 1, explanation: 'Preventive bucket settings and explicit policies reduce unintended public exposure.', format: 'concept_mcq' },
  { difficulty: 'Intermediate', prompt: 'what is a primary benefit of managed database backups with tested restore procedures?', options: ['No need for monitoring', 'Recovery from data loss or corruption', 'Automatic application authorization', 'Unlimited query throughput'], answer: 1, explanation: 'Backups are valuable only when the organization can restore them within recovery objectives.', format: 'concept_mcq' },
];

function expand(category: Question['category'], contexts: readonly string[], specs: readonly Spec[], start: number): Question[] {
  return specs.flatMap((spec, specIndex) => contexts.map((context, contextIndex) => ({
    ...spec,
    id: `j1-${String(start + specIndex * contexts.length + contextIndex).padStart(3, '0')}`,
    category,
    prompt: `${context} ${spec.prompt}`,
  })));
}

export const FINAL_PACK_J1: Question[] = [
  ...expand('DSA', dsaContexts, dsaSpecs, 1),
  ...expand('DBMS', dbmsContexts, dbmsSpecs, 101),
  ...expand('System Design', systemContexts, systemSpecs, 171),
  ...expand('AI & GenAI', aiContexts, aiSpecs, 221),
  ...expand('Cloud & AWS', cloudContexts, cloudSpecs, 266),
];

// Internal guard: pack files stay ASCII, have stable consecutive IDs, and keep
// their editorial allocation independent from the global content audit.
const expectedCounts: Partial<Record<Question['category'], number>> = {
  DSA: 100,
  DBMS: 70,
  'System Design': 50,
  'AI & GenAI': 45,
  'Cloud & AWS': 35,
};

const actualCounts = FINAL_PACK_J1.reduce<Record<string, number>>((counts, question) => {
  counts[question.category] = (counts[question.category] ?? 0) + 1;
  return counts;
}, {});

if (FINAL_PACK_J1.length !== 300 || Object.entries(expectedCounts).some(([category, count]) => actualCounts[category] !== count)) {
  throw new Error('FINAL_PACK_J1 allocation changed unexpectedly.');
}

for (const [index, question] of FINAL_PACK_J1.entries()) {
  const expectedId = `j1-${String(index + 1).padStart(3, '0')}`;
  if (question.id !== expectedId || question.options.length !== 4 || question.answer < 0 || question.answer > 3) {
    throw new Error(`Invalid FINAL_PACK_J1 question: ${question.id}`);
  }
  if (![question.prompt, question.explanation, ...question.options].every((value) => /^[\x00-\x7F]*$/.test(value))) {
    throw new Error(`Non-ASCII content in FINAL_PACK_J1: ${question.id}`);
  }
}
