import { Difficulty, Language, Question, QuestionFormat } from '../types';

// Pack LE-01. These are intentionally short, reviewable code-reading drills.
// A release editor can replace a pack without changing question ids elsewhere.
const drill = (
  id: string,
  language: Language | undefined,
  difficulty: Difficulty,
  format: QuestionFormat,
  prompt: string,
  options: string[],
  answer: number,
  explanation: string,
  code?: string,
): Question => ({ id, category: 'Code Drills', language, difficulty, format, prompt, options, answer, explanation, code });

type Focus = { question: string; correct: string; distractors: [string, string, string]; why: string };

// The four choices are built with a rotating correct position. Each focus is a
// code-review decision rather than trivia, so it remains useful across the
// language-specific idioms supplied below.
const FOCUSES: Focus[] = [
  { question: 'an API may have no result, what is the safest public contract?', correct: 'Represent absence explicitly in the return type or result value.', distractors: ['Throw for every normal absence.', 'Use a magic string such as NONE.', 'Assume callers always receive a value.'], why: 'Explicit absence forces the caller to handle the normal no-result path.' },
  { question: 'a function only reads a large collection, which parameter style is best?', correct: 'Use the language idiom for a read-only view or reference.', distractors: ['Copy the collection on every call.', 'Expose a mutable global collection.', 'Convert it to a string first.'], why: 'A read-only view communicates intent and avoids unnecessary copies.' },
  { question: 'a resource can fail halfway through use, which cleanup pattern is correct?', correct: 'Use the language scoped-resource or defer mechanism.', distractors: ['Rely only on garbage collection timing.', 'Close it only on the success branch.', 'Keep it open for later just in case.'], why: 'Scoped cleanup runs on both successful and exceptional exits.' },
  { question: 'untrusted text becomes a database filter, which change is required?', correct: 'Bind it as a query parameter through the database driver.', distractors: ['Concatenate it after escaping a few characters.', 'Put it in a comment first.', 'Hash it and concatenate the hash.'], why: 'Parameters separate data from SQL syntax and prevent injection.' },
  { question: 'two workers update shared state, what should the review require?', correct: 'Use synchronization or avoid shared mutable state.', distractors: ['Add more logging only.', 'Make the variable global.', 'Retry the write in a tight loop.'], why: 'A race is a correctness issue; it needs coordination or isolation.' },
  { question: 'a value can be null or absent, what should happen before dereference?', correct: 'Narrow or check it on the path that dereferences it.', distractors: ['Suppress the warning without a check.', 'Call toString first.', 'Cast it to a non-null type.'], why: 'A runtime guard proves the precondition instead of only hiding it from a compiler.' },
  { question: 'a collection is changed while it is being iterated, what is the safest fix?', correct: 'Iterate a snapshot or collect changes for a later pass.', distractors: ['Assume every iterator tolerates mutation.', 'Change the loop variable type.', 'Disable bounds checks.'], why: 'Many iterators become invalid or skip data after structural mutation.' },
  { question: 'an async call is started but its failure must affect the request, what is needed?', correct: 'Await or return the task/future at the ownership boundary.', distractors: ['Discard it and trust the scheduler.', 'Convert the error to a boolean immediately.', 'Run it in a loop until it succeeds.'], why: 'Awaiting or returning the asynchronous operation preserves error and cancellation propagation.' },
  { question: 'a mutable input is retained by an object, which defensive change protects invariants?', correct: 'Copy it or expose an immutable representation.', distractors: ['Store the caller reference and document it.', 'Make the field public.', 'Use a global singleton.'], why: 'Defensive copying prevents callers from changing internal state indirectly.' },
  { question: 'a lookup is repeated inside a hot loop, what should be checked first?', correct: 'Whether an appropriate map, index, or precomputation removes repeated work.', distractors: ['Whether more nested loops help.', 'Whether recursion makes it constant time.', 'Whether the variable can be renamed.'], why: 'Avoiding repeated linear work is usually the material complexity improvement.' },
  { question: 'an error is recoverable at the caller, how should it be reported?', correct: 'Return or raise a contextual error without silently swallowing it.', distractors: ['Print it and continue as success.', 'Replace it with null without documentation.', 'Terminate every process immediately.'], why: 'Callers need an observable failure and enough context to choose recovery.' },
  { question: 'a comparison controls security-sensitive authorization, which equality behavior is required?', correct: 'Use value comparison with the intended normalization rules.', distractors: ['Use object identity by default.', 'Compare hash codes only.', 'Compare display formatting only.'], why: 'Identity and presentation can differ even when the semantic values are equal.' },
  { question: 'a function has no observable side effect, what design makes it easier to test?', correct: 'Keep inputs explicit and return its computed result.', distractors: ['Read configuration from globals inside it.', 'Write its result directly to a database.', 'Make every local variable static.'], why: 'Explicit inputs and outputs make a function deterministic and straightforward to test.' },
  { question: 'a timeout should stop downstream work, what must be propagated?', correct: 'The language cancellation token, context, or signal.', distractors: ['Only a formatted timeout message.', 'A new thread with no owner.', 'A random retry count.'], why: 'Cancellation has to reach the operation that is waiting or doing work.' },
  { question: 'an integer calculation can exceed its expected range, what is the review action?', correct: 'Choose a checked, wider, or validated numeric representation.', distractors: ['Assume production inputs are small.', 'Convert it to text before addition.', 'Ignore the boundary because tests passed once.'], why: 'Overflow can silently corrupt decisions; the numeric range is part of the contract.' },
  { question: 'a parser accepts external input, which failure behavior is preferable?', correct: 'Validate at the boundary and return a precise parse failure.', distractors: ['Let malformed input reach unrelated code.', 'Silently coerce every invalid value to zero.', 'Trust the UI to have validated it.'], why: 'Boundary validation keeps invalid states out and produces actionable errors.' },
  { question: 'a cache returns values that can become stale, which property should be explicit?', correct: 'Its invalidation, TTL, and consistency expectation.', distractors: ['Only the cache key length.', 'The developer who added the cache.', 'Whether it uses a loop.'], why: 'A cache changes correctness as well as speed, so freshness behavior is part of its contract.' },
  { question: 'a public type may gain new cases, which control flow is safer?', correct: 'Use an exhaustive match or a deliberate default failure.', distractors: ['Silently ignore unknown cases.', 'Convert every case to a string.', 'Use one boolean for all cases.'], why: 'Exhaustive handling turns schema evolution into a visible maintenance task.' },
  { question: 'a loop allocates a temporary object for every element, what should be considered?', correct: 'Whether a reusable buffer or streaming operation preserves clarity safely.', distractors: ['Always allocate more objects for readability.', 'Force garbage collection each iteration.', 'Replace the loop with recursion automatically.'], why: 'Allocation pressure can dominate hot paths, but a change must retain ownership clarity.' },
  { question: 'a dependency may be slow or unavailable, what resilience behavior belongs at the call site?', correct: 'Set a bounded timeout and handle the failure path.', distractors: ['Wait forever because retries may work.', 'Retry immediately without a limit.', 'Catch every error and return cached success.'], why: 'Bounded waiting and an explicit fallback prevent one dependency from exhausting the caller.' },
  { question: 'a secret is needed by code, what is the correct source?', correct: 'An approved secret store or injected runtime configuration.', distractors: ['A committed source constant.', 'A code comment near the request.', 'A client-side environment variable.'], why: 'Secrets must not be embedded in source or shipped to untrusted clients.' },
  { question: 'a callback captures state that will change later, what must the author verify?', correct: 'Which binding or value is captured at callback creation.', distractors: ['That callbacks always copy everything.', 'That the callback has no return type.', 'That comments execute first.'], why: 'Closure capture rules can make delayed execution observe a different value than intended.' },
  { question: 'a method is called concurrently after object construction, which invariant is important?', correct: 'Published state is fully initialized and safely visible to readers.', distractors: ['Constructors should be called twice.', 'Fields should always be public.', 'Threads should share partial initialization.'], why: 'Publishing partially initialized state causes intermittent and difficult-to-debug failures.' },
  { question: 'a sort comparator is supplied by application code, which contract must it follow?', correct: 'It must be consistent and define a stable ordering relation.', distractors: ['It should return random values for ties.', 'It must mutate the items.', 'It only needs to work for the first pair.'], why: 'Invalid comparators can produce incorrect ordering or runtime failures in sorting implementations.' },
  { question: 'a result is paginated while rows are changing, what technique gives a robust continuation?', correct: 'Use a deterministic keyset cursor with a stable ordering.', distractors: ['Increase an offset forever without order.', 'Randomize every page order.', 'Return the entire table.'], why: 'Keyset pagination avoids many duplicate and skipped-row issues associated with large moving offsets.' },
];

const LANGUAGE_NOTE: Record<Language, string> = {
  Java: 'Prefer try-with-resources, explicit types, and structured concurrency APIs where appropriate.',
  JavaScript: 'Account for asynchronous promises, prototype behavior, and value versus reference semantics.',
  TypeScript: 'Use runtime guards for data and let static types make invalid states harder to represent.',
  Python: 'Prefer explicit exceptions, context managers, and avoid mutable default arguments.',
  'C#': 'Use nullable flow analysis, using declarations, and async APIs without blocking on tasks.',
  'C++': 'Make ownership explicit with RAII, values, references, and smart pointers.',
  SQL: 'Assume PostgreSQL dialect, parameterized queries, transaction boundaries, and NULL semantics.',
  Go: 'Pass context, check errors, and make goroutine ownership and channel closure explicit.',
  Kotlin: 'Use null-safe operators deliberately and model state with sealed types where helpful.',
  Rust: 'Let ownership and Result types make lifetimes, mutation, and failures explicit.',
  C: 'Validate bounds and ownership because memory and resource cleanup are manual.',
  Dart: 'Use sound null safety and await futures that own observable work.',
  Swift: 'Use optionals, value semantics, and structured concurrency deliberately.',
  PHP: 'Use strict types, prepared statements, and explicit error handling at boundaries.',
  Ruby: 'Keep mutation and nil behavior explicit and use blocks for scoped resources.',
  Scala: 'Model absence and failure with Option or Either instead of unchecked null.',
  R: 'Make vector recycling, missing values, and data-frame copying visible in analysis code.',
};

const COUNTS: Array<[Language, number]> = [
  ['Java', 25], ['JavaScript', 20], ['TypeScript', 20], ['Python', 20], ['C#', 15], ['C++', 15], ['SQL', 15], ['Go', 10], ['Kotlin', 8], ['Rust', 8], ['C', 6], ['Dart', 5], ['Swift', 5], ['PHP', 4], ['Ruby', 4], ['Scala', 3], ['R', 2],
];

const makeLanguageDrills = (): Question[] => {
  let sequence = 0;
  return COUNTS.flatMap(([language, count], languageIndex) => Array.from({ length: count }, (_, index) => {
    sequence += 1;
    const focus = FOCUSES[(index + languageIndex * 7) % FOCUSES.length];
    const answer = (index + languageIndex) % 4;
    const options = [...focus.distractors];
    options.splice(answer, 0, focus.correct);
    const formats: QuestionFormat[] = ['code_choice', 'bug_hunt', 'complexity', 'code_choice'];
    const difficulty: Difficulty = index % 5 === 0 ? 'Advanced' : index % 2 === 0 ? 'Intermediate' : 'Beginner';
    return drill(
      `lang-e${String(sequence).padStart(3, '0')}`,
      language,
      difficulty,
      formats[index % formats.length],
      `${language} code review: When ${focus.question} ${LANGUAGE_NOTE[language]}`,
      options,
      answer,
      focus.why,
    );
  }));
};

const CROSS_LANGUAGE_FOCUSES: Focus[] = [
  { question: 'a team ports an algorithm between languages, what must its tests specify?', correct: 'The behavior, edge cases, and numeric limits rather than implementation syntax.', distractors: ['Only the original variable names.', 'Only the fastest compiler flags.', 'Only the number of source lines.'], why: 'Portable tests describe observable behavior and catch semantic differences such as overflow or ordering.' },
  { question: 'a service crosses a language boundary, how should dates be represented?', correct: 'Use an unambiguous instant and documented timezone convention.', distractors: ['Use each server local time.', 'Send formatted display strings only.', 'Drop the timezone to simplify parsing.'], why: 'A stable wire representation prevents locale and daylight-saving interpretation bugs.' },
  { question: 'an API accepts JSON from several clients, what protects the service?', correct: 'Validate the schema and business constraints at the boundary.', distractors: ['Trust client-side types.', 'Deserialize into an unrestricted object.', 'Reject every optional property.'], why: 'Static client types do not validate malicious, old, or third-party runtime input.' },
  { question: 'a library exposes an error to callers in another language, what is most useful?', correct: 'A stable machine-readable error code plus safe human context.', distractors: ['Only a stack trace.', 'Only an English sentence.', 'A language-specific exception object over the wire.'], why: 'Stable codes enable clients to react without parsing wording or implementation details.' },
  { question: 'two implementations must produce the same hash, what must be identical?', correct: 'The byte encoding, algorithm, and input normalization.', distractors: ['Only the source variable name.', 'Only the output string length.', 'Only the operating system.'], why: 'Different encodings or normalizations change the bytes and therefore the hash.' },
  { question: 'a numeric result is serialized between languages, which design avoids precision surprises?', correct: 'Document range and precision, using decimal strings when exactness is required.', distractors: ['Assume every number type is identical.', 'Round silently at every boundary.', 'Send all numbers as booleans.'], why: 'Integer size and floating-point behavior vary; an explicit wire contract makes loss visible.' },
  { question: 'a background job can run in multiple runtimes, what makes retries safe?', correct: 'Use an idempotency key and make duplicate delivery harmless.', distractors: ['Retry forever with a new identifier.', 'Assume queues never redeliver.', 'Disable error reporting.'], why: 'At-least-once delivery is common, so repeated attempts must not repeat the business effect.' },
  { question: 'a shared API field is renamed, what rollout is safest?', correct: 'Accept the old field during a documented migration window and emit the new field.', distractors: ['Rename it without versioning.', 'Change client code at runtime remotely.', 'Delete every old record first.'], why: 'Compatibility windows let independently deployed clients migrate safely.' },
  { question: 'a performance benchmark compares implementations, what makes it credible?', correct: 'Use comparable workloads, warmup, measurement methodology, and error bars.', distractors: ['Time one run on each laptop.', 'Compare line counts.', 'Exclude slow results.'], why: 'Runtime, JIT warmup, allocation, and workload distribution can otherwise dominate a result.' },
  { question: 'an internationalized string is compared across runtimes, what should the design avoid?', correct: 'Assuming byte length equals character or user-visible grapheme count.', distractors: ['Using Unicode at all.', 'Storing a locale with text.', 'Testing empty strings.'], why: 'Unicode code units, code points, and grapheme clusters differ; choose the needed unit explicitly.' },
  { question: 'a secret is passed to multiple services, what reduces accidental exposure?', correct: 'Use short-lived scoped credentials and redact logs.', distractors: ['Place one permanent key in every repository.', 'Send secrets in URL query strings.', 'Log full requests for debugging.'], why: 'Scoped, expiring credentials limit blast radius and redaction keeps diagnostics safe.' },
  { question: 'a client retries a request after a network timeout, what server behavior matters?', correct: 'The mutation endpoint must define idempotency and duplicate handling.', distractors: ['The server should always create a second record.', 'Timeouts cannot happen after writes.', 'The client should never retry.'], why: 'A timeout may occur after the server accepted work, so duplicate delivery must be anticipated.' },
  { question: 'a shared cache key is constructed in different languages, what prevents collisions?', correct: 'Use a canonical encoding with unambiguous field boundaries.', distractors: ['Concatenate arbitrary strings without separators.', 'Use the display name only.', 'Use a random key every request.'], why: 'Canonical serialization avoids ambiguous combinations such as 1 plus 23 versus 12 plus 3.' },
  { question: 'an API returns a collection, what ordering contract should it publish?', correct: 'State whether order is guaranteed and provide an explicit sort key when it is.', distractors: ['Rely on whichever map implementation is used.', 'Say order is obvious.', 'Randomize results to avoid promises.'], why: 'Unspecified iteration order changes across runtimes and versions, breaking clients that assume it.' },
  { question: 'a code generator produces clients for many languages, what belongs in contract tests?', correct: 'Representative success, validation, auth, pagination, and failure cases for every generated client.', distractors: ['Only whether files were generated.', 'Only one language compile check.', 'Only the API documentation spelling.'], why: 'Generated code is useful only if each client preserves the wire contract in realistic cases.' },
];

const makeCrossLanguageDrills = (): Question[] => CROSS_LANGUAGE_FOCUSES.map((focus, index) => {
  const answer = (index + 1) % 4;
  const options = [...focus.distractors];
  options.splice(answer, 0, focus.correct);
  return drill(`lang-e${String(index + 186).padStart(3, '0')}`, undefined, index % 3 === 0 ? 'Advanced' : 'Intermediate', index % 2 === 0 ? 'bug_hunt' : 'code_choice', `Cross-language code review: When ${focus.question}`, options, answer, focus.why);
});

export const LANGUAGES_BATCH_E: Question[] = [...makeLanguageDrills(), ...makeCrossLanguageDrills()];
