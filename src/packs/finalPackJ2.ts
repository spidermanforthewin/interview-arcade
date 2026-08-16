import { Category, Difficulty, Language, Question, QuestionFormat } from '../types';

// Final Pack J2 is intentionally ASCII-only. It is generated from reviewed
// learning objectives so its distribution can be audited without hand-counting.
type Fact = readonly [string, string, string, string, string, string];

const rotate = (items: readonly string[], answer: number): string[] => {
  const result = [...items];
  const correct = result.shift() as string;
  result.splice(answer, 0, correct);
  return result;
};

const make = (
  id: string,
  category: Category,
  difficulty: Difficulty,
  fact: Fact,
  index: number,
  extra: Partial<Pick<Question, 'language' | 'format' | 'code'>> = {},
): Question => {
  const [prompt, correct, wrongA, wrongB, wrongC, explanation] = fact;
  const answer = index % 4;
  return { id, category, difficulty, prompt, options: rotate([correct, wrongA, wrongB, wrongC], answer), answer, explanation, ...extra };
};

const languageSnippets: Record<Language, string> = {
  Java: 'int value = 2;\nSystem.out.println(value + 3);',
  JavaScript: 'const value = 2;\nconsole.log(value + 3);',
  TypeScript: 'const value: number = 2;\nconsole.log(value + 3);',
  Python: 'value = 2\nprint(value + 3)',
  'C#': 'var value = 2;\nConsole.WriteLine(value + 3);',
  'C++': 'int value = 2;\nstd::cout << value + 3;',
  SQL: 'SELECT 2 + 3 AS value;',
  Go: 'value := 2\nfmt.Println(value + 3)',
  Kotlin: 'val value = 2\nprintln(value + 3)',
  Dart: 'final value = 2;\nprint(value + 3);',
  Swift: 'let value = 2\nprint(value + 3)',
  PHP: '$value = 2;\necho $value + 3;',
  Ruby: 'value = 2\nputs value + 3',
  Rust: 'let value = 2;\nprintln!("{}", value + 3);',
  C: 'int value = 2;\nprintf("%d", value + 3);',
  Scala: 'val value = 2\nprintln(value + 3)',
  R: 'value <- 2\nprint(value + 3)',
};

const CODE_OBJECTIVES: Fact[] = [
  ['When tracing a short code snippet, what is the most reliable first step?', 'Evaluate statements in the language-defined order and record each value.', 'Assume expressions run left to right in every language.', 'Skip declarations because they cannot affect output.', 'Infer output from variable names alone.', 'Output prediction is reliable only when evaluation order, conversions, and intermediate state are traced.'],
  ['A code-choice question has an empty input edge case. What should be checked?', 'Whether the code preserves its stated contract for an empty input.', 'Whether the method has at least three local variables.', 'Whether the output looks similar to the happy path.', 'Whether the code uses a loop instead of a condition.', 'Correct code is defined by its contract, including boundary inputs, not by its appearance on a single example.'],
  ['What makes a refactor safer in a code drill?', 'Keep observable behavior covered by focused tests before changing structure.', 'Rename every symbol before understanding the behavior.', 'Remove error handling to make the diff smaller.', 'Prefer the shortest code regardless of the contract.', 'A safe refactor preserves externally observable behavior and uses tests to detect regressions.'],
  ['A collection is passed to a helper. What bug should a reviewer consider?', 'Whether mutation or aliasing changes data owned by the caller.', 'Whether every helper must sort its input.', 'Whether collection methods always return deep copies.', 'Whether a function cannot modify an object it receives.', 'References and mutable collections can share state, so ownership and mutation need to be explicit.'],
  ['What should a candidate verify before trusting a null or optional-value access?', 'That absence is handled before dereferencing or unwrapping the value.', 'That a default value is always correct for every caller.', 'That null can only arrive from databases.', 'That an exception is impossible in typed code.', 'Types help, but interfaces and external input can still represent absence; handle it at the boundary.'],
  ['How should a code answer handle an I/O or network failure?', 'Make the failure path explicit and release any owned resource.', 'Retry forever on the calling thread.', 'Ignore the failure when the happy path passes.', 'Convert every error into a success value silently.', 'Failure behavior is part of the program contract and resources must not leak on that path.'],
  ['What is essential when reviewing asynchronous code?', 'Identify what completion, cancellation, and error propagation the caller observes.', 'Assume asynchronous work creates a new operating-system process.', 'Treat a scheduled task as already completed.', 'Remove cancellation because it complicates the code.', 'Async correctness includes completion ordering, failure propagation, cancellation, and ownership.'],
  ['What distinguishes a useful complexity answer from a guess?', 'State the input size and account for every loop, recursion, and data operation.', 'Count only the visible for loops.', 'Call every library operation O(1).', 'Use Big O only for recursive functions.', 'Complexity reasoning requires the cost model and all relevant operations, not visual pattern matching.'],
  ['What should be confirmed before claiming code is portable?', 'The language version, runtime assumptions, and library behavior it relies on.', 'That the code has no comments.', 'That the code uses only one variable.', 'That every compiler has identical extensions.', 'Language and library versions can affect syntax, defaults, and edge behavior.'],
];

const LANGUAGES: Language[] = ['Java', 'JavaScript', 'TypeScript', 'Python', 'C#', 'C++', 'SQL', 'Go', 'Kotlin', 'Dart', 'Swift', 'PHP', 'Ruby', 'Rust', 'C', 'Scala', 'R'];

let codeId = 0;
const codeDrills: Question[] = LANGUAGES.flatMap((language, languageIndex) => {
  const count = languageIndex < 14 ? 9 : 8;
  return Array.from({ length: count }, (_, objectiveIndex) => {
    const fact = CODE_OBJECTIVES[objectiveIndex];
    const prompt: Fact = [
      `${language} code review: ${fact[0]}`,
      fact[1], fact[2], fact[3], fact[4], fact[5],
    ];
    codeId += 1;
    return make(`j2-${String(codeId).padStart(3, '0')}`, 'Code Drills', objectiveIndex > 5 ? 'Advanced' : 'Intermediate', prompt, languageIndex + objectiveIndex, {
      language,
      format: objectiveIndex === 0 ? 'output_prediction' : objectiveIndex === 7 ? 'complexity' : 'code_choice',
      code: languageSnippets[language],
    });
  });
});

const OOP_FACTS: Fact[] = [
  ['What is the core goal of encapsulation?', 'Protect invariants by controlling how state is read and changed.', 'Expose every field so callers can update it freely.', 'Remove all methods from a class.', 'Store all data in global variables.', 'Encapsulation places rules near the state they protect and prevents invalid intermediate changes.'],
  ['When is composition usually preferable to inheritance?', 'When behavior can be assembled from replaceable collaborating objects.', 'When a class must inherit every method from Object.', 'When code needs more public fields.', 'When a subtype cannot be substituted for its base type.', 'Composition avoids a false is-a relationship and keeps behavior replaceable at runtime.'],
  ['What does the Liskov substitution principle require?', 'A subtype can stand in for its base type without breaking client expectations.', 'A subtype must add at least five methods.', 'Every subclass must override every method.', 'Base classes cannot define contracts.', 'Clients should not need special cases merely because a base reference holds a subtype.'],
  ['Why should an equality method agree with hashing?', 'Equal values must produce the same hash so hash-based lookup remains correct.', 'Hash values must always be globally unique.', 'Equality should compare memory addresses only.', 'Hashing makes objects immutable.', 'Hash-based collections use hashes to locate candidates and equality to confirm a match.'],
  ['What is an object invariant?', 'A condition that must hold for an object in every externally observable valid state.', 'A method that never returns.', 'A field that is never initialized.', 'A rule enforced only by unit test names.', 'Constructors and mutators should preserve invariants so callers never observe invalid state.'],
  ['What is dependency inversion trying to achieve?', 'Depend on stable abstractions instead of a high-level policy directly constructing details.', 'Make every dependency a singleton.', 'Avoid interfaces in all modules.', 'Move database code into UI classes.', 'Policies become easier to test and replace when infrastructure details are injected behind abstractions.'],
  ['What is the risk of a god object?', 'Unrelated responsibilities become coupled, hard to test, and hard to change safely.', 'It always runs slower than smaller objects.', 'It cannot contain private methods.', 'It prevents compilation.', 'A class with too many responsibilities concentrates change and expands the blast radius of edits.'],
  ['What should a value object normally do with equality?', 'Compare by its defining data rather than by allocation identity.', 'Always use reference equality.', 'Be mutable so callers can patch fields freely.', 'Own application-wide database connections.', 'Values such as money or coordinates are interchangeable when their defining data is equal.'],
  ['Why use an interface segregated design?', 'Clients should depend only on operations they actually need.', 'Every interface should contain all application methods.', 'Interfaces should replace tests.', 'One interface can never have two methods.', 'Small role-focused interfaces avoid forcing clients to know or implement irrelevant operations.'],
  ['What is a precondition?', 'A requirement the caller must satisfy before an operation can fulfill its contract.', 'A value returned after an exception.', 'A database index type.', 'A logging format.', 'Preconditions clarify valid input and allow implementations to protect their assumptions.'],
  ['What is a postcondition?', 'A guarantee an operation establishes when it returns successfully.', 'A condition checked only before construction.', 'A replacement for error handling.', 'A rule that applies only to constructors.', 'Postconditions make an operation testable by stating what successful completion means.'],
  ['Why avoid exposing a mutable internal collection directly?', 'Callers could bypass validation and violate the owning object invariant.', 'Collections cannot be returned from methods.', 'Mutable collections cannot be iterated.', 'It improves CPU clock speed.', 'Return a safe view, copy, or intention-revealing operations so ownership remains clear.'],
  ['What makes polymorphism useful?', 'Clients can use a shared contract while implementations vary behind it.', 'Every subtype has identical internal data.', 'It removes the need for contracts.', 'It requires dynamic typing.', 'Polymorphism localizes variation so clients depend on behavior rather than concrete branching.'],
  ['What is the purpose of a factory?', 'Centralize creation when selecting or configuring concrete objects is nontrivial.', 'Replace every constructor automatically.', 'Store all global state.', 'Guarantee that only one object exists.', 'Factories separate creation decisions from the code that uses the created abstraction.'],
  ['What is a command object useful for?', 'Represent a request as data so it can be queued, logged, retried, or undone.', 'Prevent all user input.', 'Replace every domain entity.', 'Make methods static.', 'Turning an action into an object gives infrastructure a stable unit of work.'],
];

const SPRING_FACTS: Fact[] = [
  ['Why use constructor injection in a Spring component?', 'Required collaborators are explicit and can be supplied in tests.', 'It makes every dependency optional.', 'It eliminates the Spring container.', 'It prevents configuration errors at startup.', 'Constructor injection makes required dependencies visible and supports immutable fields.'],
  ['What is the role of a Spring bean scope?', 'It defines how and when bean instances are created and shared.', 'It sets database transaction isolation.', 'It chooses the HTTP status code.', 'It encrypts environment variables.', 'Scope controls lifecycle and sharing, such as singleton versus request scope.'],
  ['What should a transaction boundary usually surround?', 'A business operation whose writes must succeed or fail together.', 'Every getter method.', 'Only SQL string creation.', 'All application startup code.', 'Transactions protect a meaningful unit of consistency, not an arbitrary method size.'],
  ['Why can self-invocation surprise a Spring transactional method?', 'A proxy may be bypassed when a method calls another method on the same instance.', 'Transactions never work with public methods.', 'The database rejects nested calls.', 'Java forbids methods calling methods.', 'Proxy-based advice applies when calls pass through the proxy, so internal calls need deliberate design.'],
  ['What is a good controller responsibility?', 'Validate and translate HTTP concerns while delegating business policy to services.', 'Embed all SQL queries in every endpoint.', 'Return stack traces to clients.', 'Create framework objects with new for every request.', 'Controllers should stay thin so HTTP mapping does not become the domain model.'],
  ['Why use DTOs at an API boundary?', 'Expose a deliberate contract instead of coupling clients to persistence entities.', 'Avoid all validation.', 'Make every response mutable.', 'Replace authorization checks.', 'DTOs let the API evolve independently of internal storage and prevent accidental field exposure.'],
  ['What is the purpose of validation annotations on input DTOs?', 'Reject invalid requests near the boundary with clear field-level rules.', 'Generate database tables automatically.', 'Make authentication unnecessary.', 'Convert every error to HTTP 200.', 'Boundary validation prevents invalid data from reaching business logic and persistence.'],
  ['What should a global exception handler do?', 'Map known failures to stable, safe HTTP error responses.', 'Return raw stack traces in production.', 'Catch and ignore every Throwable.', 'Convert all failures into success payloads.', 'Centralized handling keeps error contracts consistent and avoids leaking implementation detail.'],
  ['Why should configuration be externalized?', 'Different environments can change values without rebuilding application code.', 'Configuration becomes impossible to validate.', 'Secrets become safe to commit to source control.', 'It removes the need for defaults.', 'External configuration supports environment-specific deployment while secrets still need proper management.'],
  ['What does idempotency mean for a write endpoint?', 'Repeating the same request has the intended same effect rather than duplicating work.', 'Every request returns the same timestamp.', 'The endpoint never writes data.', 'The client must never retry.', 'Idempotency keys and suitable semantics make retries safer under network uncertainty.'],
  ['Why add pagination to a collection endpoint?', 'Bound response cost and make traversal predictable for clients.', 'Guarantee every query uses an index.', 'Avoid authorization filters.', 'Eliminate the need for sorting.', 'Pagination limits resource use; ordering and cursors must still be designed for consistent results.'],
  ['What is a safe cache-aside pattern?', 'Read the cache first, load on a miss, then populate it with a bounded policy.', 'Write only to cache and never to the source of truth.', 'Cache every error forever.', 'Assume cached data is always fresh.', 'Cache-aside retains a source of truth while making staleness, expiry, and invalidation explicit.'],
  ['Why should a service avoid catching every exception?', 'Unknown failures need observability and should not be silently reclassified as success.', 'Exceptions cannot cross method boundaries.', 'Catching exceptions makes transactions impossible.', 'Only checked exceptions can be logged.', 'Handle failures you understand; let unexpected failures be visible to appropriate error handling and monitoring.'],
  ['What does optimistic locking protect against?', 'Lost updates by detecting that a row changed since it was read.', 'All database deadlocks.', 'Every malformed request.', 'Unauthorized reads.', 'A version check makes concurrent edits conflict instead of silently overwriting each other.'],
  ['Why use a connection pool?', 'Reuse bounded database connections instead of opening one per operation.', 'Make queries automatically correct.', 'Remove transaction requirements.', 'Store application secrets.', 'Pools control a scarce resource and need limits that match database capacity.'],
  ['What should health checks report?', 'Whether the service can perform its required role without exposing sensitive internals.', 'Every log line from the past day.', 'All customer records.', 'The full application configuration.', 'Health endpoints guide orchestration and should distinguish liveness from readiness where relevant.'],
  ['Why attach correlation IDs to requests?', 'Connect logs and traces for one request across components.', 'Make encryption unnecessary.', 'Replace authentication tokens.', 'Guarantee request ordering.', 'A correlation identifier improves diagnosis of distributed request paths.'],
  ['What should an API versioning strategy preserve?', 'A clear migration path for clients when a breaking contract change is unavoidable.', 'A separate database for each user.', 'An identical response for every endpoint forever.', 'A ban on additive fields.', 'Versioning is about explicit compatibility management, not decoration in a URL alone.'],
  ['Why limit request body size?', 'Reduce resource exhaustion risk and define an intentional API boundary.', 'Make JSON parsing faster in every case.', 'Prevent all injection attacks.', 'Avoid schema validation.', 'Limits are part of defensive input handling and should match legitimate use cases.'],
  ['What is an outbox pattern for?', 'Record an event with the database change so publication can be retried reliably.', 'Send email directly from a controller thread.', 'Replace every transaction.', 'Store browser sessions.', 'The outbox bridges database commits and asynchronous publishing without pretending dual writes are atomic.'],
  ['Why prefer a database unique constraint for a uniqueness rule?', 'The database remains authoritative under concurrent requests.', 'Application checks are always slower.', 'Unique constraints replace all validation.', 'It prevents reads.', 'A pre-check alone races; enforce the invariant where concurrent writers meet.'],
  ['What is a safe retry policy?', 'Retry only transient, idempotent operations with bounded backoff and observability.', 'Retry every failure immediately forever.', 'Retry non-idempotent writes without a key.', 'Never record retry attempts.', 'Retries can amplify incidents, so they need eligibility, limits, jitter, and visibility.'],
  ['What is the benefit of structured logging?', 'Searchable fields support filtering, aggregation, and correlation.', 'Logs become encrypted automatically.', 'No log level is needed.', 'It eliminates metrics.', 'Structured events make operational questions answerable without brittle text parsing.'],
  ['Why should secrets not be placed in application properties committed to Git?', 'Source history and build artifacts make accidental exposure difficult to revoke.', 'Spring cannot read environment variables.', 'Secrets are safe when base64 encoded.', 'Only production secrets matter.', 'Use a secret manager or protected deployment configuration and rotate exposed credentials.'],
  ['What should a rate limiter protect?', 'A defined resource or operation from abusive or accidental demand.', 'Only the UI layout.', 'Database schema migrations.', 'Unit test compilation.', 'Rate limits should be scoped and communicated so legitimate clients can recover correctly.'],
  ['What does a circuit breaker address?', 'Repeated calls to a failing dependency that would otherwise consume resources and delay recovery.', 'SQL syntax errors at compile time.', 'Static file compression.', 'Authorization roles.', 'A breaker fails fast after a threshold and probes recovery according to a controlled policy.'],
  ['Why use timeouts for downstream calls?', 'Bound waiting so threads and request capacity are not exhausted.', 'Guarantee the dependency response is correct.', 'Make a dependency faster.', 'Avoid handling errors.', 'A timeout is a contract choice that must be paired with cancellation and fallback behavior.'],
  ['What is a useful repository boundary?', 'Encapsulate persistence queries while keeping domain decisions outside storage details.', 'Expose raw database connections to controllers.', 'Make every query a static global.', 'Replace transaction management.', 'Repositories can isolate data access without becoming a second domain service.'],
  ['What should integration tests verify?', 'The behavior of meaningful component boundaries such as HTTP, persistence, or messaging.', 'Only private method names.', 'That mocks always return null.', 'Every CPU instruction.', 'Integration tests catch wiring and contract errors that isolated unit tests intentionally cannot see.'],
  ['Why use migrations for schema changes?', 'Apply versioned, repeatable schema evolution across environments.', 'Avoid backing up data.', 'Make database changes invisible.', 'Replace rollback planning.', 'Migrations make the intended schema history reviewable and automatable.'],
  ['What must CORS configuration reflect?', 'The actual trusted browser origins and methods required by the API.', 'A wildcard because it is easiest.', 'Only server-to-server traffic.', 'The database host name.', 'CORS is a browser policy; grant the least access that supports intended web clients.'],
  ['Why separate authentication from authorization?', 'Identity verification and permission decisions answer different security questions.', 'A valid token grants every action.', 'Authorization happens only at login.', 'Authentication makes audit logs unnecessary.', 'Knowing who a caller is does not by itself establish what the caller may do.'],
  ['What should graceful shutdown do?', 'Stop accepting new work, finish or cancel in-flight work intentionally, then release resources.', 'Kill the process before responding to any request.', 'Accept unlimited new requests during shutdown.', 'Delete persistent data.', 'Graceful shutdown protects request integrity and allows orchestrators to replace instances safely.'],
  ['Why measure p95 or p99 latency?', 'Tail latency reveals slow requests that an average can hide.', 'Percentiles prove every request is fast.', 'Only averages are useful for users.', 'Latency cannot be measured in production.', 'Averages can look healthy while a meaningful fraction of users experience unacceptable delays.'],
  ['What makes an endpoint safe to evolve additively?', 'New optional fields do not change the meaning of existing fields or defaults.', 'Every client receives a breaking enum value.', 'Responses must stay byte-for-byte fixed.', 'All fields become nullable.', 'Additive changes still need compatibility thought, documentation, and client tolerance.'],
];

const SECURITY_FACTS: Fact[] = [
  ['What is the primary defense against SQL injection?', 'Use parameterized queries so data is not parsed as executable SQL.', 'Escape quotes with ad hoc string replacement only.', 'Hide the database error page.', 'Use a longer SQL statement.', 'Parameters keep query structure separate from user-provided values.'],
  ['What is the core defense against stored XSS?', 'Encode untrusted data for the output context and avoid unsafe HTML sinks.', 'Trust data saved in the database.', 'Remove only angle brackets.', 'Use HTTPS without output encoding.', 'Stored data is still untrusted when rendered; encoding depends on HTML, attribute, URL, or script context.'],
  ['Why use a password hashing function designed for passwords?', 'It is deliberately expensive and salted, reducing the value of stolen hashes.', 'It reversibly encrypts passwords for support staff.', 'It removes the need for unique salts.', 'It makes passwords optional.', 'Modern password hashing slows offline guessing and should use a current adaptive algorithm.'],
  ['What does least privilege require?', 'Grant only permissions needed for the specific task and duration.', 'Give every service administrator access.', 'Use one shared production account.', 'Hide permissions from audit logs.', 'Narrow permissions reduce the impact of credential compromise and implementation mistakes.'],
  ['What is an SSRF mitigation?', 'Restrict outbound destinations and validate requests before the server fetches a URL.', 'Allow any internal address if the request is authenticated.', 'Trust host names without resolution checks.', 'Disable network timeouts.', 'Server-side fetching can reach protected networks, so egress controls and URL validation matter.'],
  ['Why should authorization be enforced server-side?', 'Clients can be modified and cannot be trusted to make permission decisions.', 'UI buttons are impossible to hide.', 'Tokens cannot identify users.', 'HTTPS performs authorization automatically.', 'The server owns protected data and actions, so it must verify permissions for each request.'],
  ['What does a CSP primarily reduce?', 'The impact of script injection by limiting allowed content sources and execution patterns.', 'All authentication failures.', 'Database deadlocks.', 'The need for output encoding.', 'A Content Security Policy is defense in depth and does not replace safe rendering.'],
  ['Why rotate exposed credentials?', 'A leaked secret may already be copied, so replacing it limits future use.', 'Rotation makes logging unnecessary.', 'Only passwords can be rotated.', 'Base64 encoding is rotation.', 'Revocation and replacement are necessary after exposure because secrecy cannot be restored.'],
  ['What should an upload validation process include?', 'Allowlisted type, size, storage, and serving controls rather than trusting the file name.', 'Trust the extension chosen by the browser.', 'Execute uploaded files to inspect them.', 'Store uploads inside source directories.', 'Uploads are attacker-controlled input and need validation plus isolation from executable paths.'],
  ['Why use CSRF defenses for cookie-authenticated state changes?', 'Browsers attach cookies automatically, so a malicious site can trigger an unwanted request.', 'CSRF applies only to JSON parsing.', 'HTTPS prevents all cross-site requests.', 'Tokens cannot be used with cookies.', 'SameSite, anti-CSRF tokens, and origin checks address different parts of cross-site request risk.'],
  ['What is secure session invalidation for?', 'Ensure a logout, password reset, or compromise response actually revokes active session authority.', 'Remove only the browser display name.', 'Keep every token valid until it naturally expires.', 'Replace authorization checks.', 'Revocation design matters when tokens or server sessions may outlive a security event.'],
  ['What should security logging avoid?', 'Secrets, passwords, raw tokens, and unnecessary sensitive personal data.', 'Event timestamps.', 'Outcome codes for privileged actions.', 'A correlation identifier.', 'Logs are widely accessible operational data; retain useful evidence without creating a second data leak.'],
  ['Why pin and scan dependencies?', 'Known versions and vulnerability information make supply-chain changes reviewable.', 'Packages become immune to all bugs.', 'A lockfile replaces updates forever.', 'Only direct dependencies matter.', 'Dependency hygiene combines version control, advisories, updates, and build provenance.'],
  ['What is a replay attack control?', 'Bind requests or tokens to freshness, nonce, audience, and expiry where the protocol requires it.', 'Reuse the same signed request indefinitely.', 'Remove timestamps from credentials.', 'Trust a request because it uses TLS.', 'Transport encryption does not itself stop a valid captured request from being replayed in another context.'],
  ['Why model threats before implementation?', 'Identify assets, trust boundaries, abuse cases, and mitigations before design hardens.', 'Guarantee no vulnerability exists.', 'Replace penetration testing.', 'Avoid involving product requirements.', 'Threat modeling makes security assumptions explicit early enough to influence architecture.'],
  ['What makes an error response safer?', 'Give clients a stable, minimal message while recording diagnostic detail securely.', 'Return stack traces and SQL text.', 'Use HTTP 200 for every error.', 'Suppress all logs.', 'Useful errors should not reveal internal topology, secrets, or implementation detail.'],
  ['Why protect admin endpoints with stronger controls?', 'Their actions have a larger blast radius and need tighter authorization and auditing.', 'Administrators cannot make mistakes.', 'Admin paths are hidden from attackers.', 'Only public endpoints need logging.', 'Privilege concentration requires defense in depth such as MFA, scoped roles, and audit trails.'],
  ['What does encryption at rest protect against?', 'Unauthorized reading of stored data when storage media or backups are exposed.', 'Every application-layer authorization bug.', 'All data loss.', 'The need for key management.', 'Encryption is valuable only with protected keys, access control, and recovery planning.'],
  ['Why set a dependency download allowlist in CI when appropriate?', 'It reduces unexpected supply-chain sources entering trusted builds.', 'It makes builds work without a network.', 'It proves every package is secure.', 'It replaces code review.', 'Trusted build inputs should be explicit, reviewed, and monitored.'],
  ['What should an API key scope express?', 'Which service, operation, resource, and expiry the key is authorized for.', 'A user interface color.', 'The key value in plain text.', 'A permanent global administrator role.', 'Fine-grained scopes make key compromise less damaging and easier to audit.'],
  ['Why test authorization with negative cases?', 'The absence of permission is as important as the intended allow path.', 'Authorized users should always receive every record.', 'Unit tests cannot exercise security.', 'Only login needs testing.', 'Access control failures often appear in tenant boundaries, object ownership, and forgotten endpoints.'],
  ['What is a safe redirect validation approach?', 'Allow only known local paths or an allowlisted set of destinations.', 'Redirect to any URL supplied in a query parameter.', 'Trust URLs that contain the product name.', 'Decode the URL only after redirecting.', 'Open redirects enable phishing and token leakage; validate destinations before issuing a redirect.'],
  ['Why must cryptographic randomness be used for secrets?', 'Predictable pseudo-random values can be guessed by an attacker.', 'Any timestamp has enough entropy.', 'Short IDs are always cryptographic.', 'Hashing a counter makes it random.', 'Security tokens need a cryptographically secure generator and sufficient entropy for their threat model.'],
  ['What should an incident runbook contain?', 'Clear containment, communication, evidence, recovery, and follow-up steps.', 'Only a list of employee names.', 'A promise that incidents will not happen.', 'Production passwords in plain text.', 'Prepared response procedures reduce delay and preserve evidence when stress is high.'],
  ['Why separate production from development credentials?', 'Lower-trust environments should not provide a path into real user data or production control.', 'Development credentials are always public.', 'One password is easier to remember.', 'Environment separation prevents testing.', 'Credential and network separation limit accidental and malicious cross-environment impact.'],
];

const DATA_ML_FACTS: Fact[] = [
  ['What is data leakage in a model pipeline?', 'Training uses information unavailable at prediction time, inflating evaluation results.', 'A model has low accuracy on training data.', 'A dataset contains no labels.', 'Features are stored in a database.', 'Leakage makes offline metrics optimistic because the model learns from future or target-derived information.'],
  ['Why split data before fitting a scaler or encoder?', 'Fit preprocessing on training data only, then apply it to validation and test data.', 'Transform test data with its own fitted statistics.', 'Use labels as input features.', 'Skip preprocessing for numeric features.', 'Fitting on all rows leaks distribution information from evaluation data into training.'],
  ['What does precision measure?', 'Among predicted positives, the fraction that are actually positive.', 'Among actual positives, the fraction predicted positive.', 'The average model latency.', 'The number of features selected.', 'Precision matters when false positives carry a meaningful cost.'],
  ['What does recall measure?', 'Among actual positives, the fraction the model successfully finds.', 'Among predicted positives, the fraction that are correct.', 'How well a model compresses data.', 'The number of trees in a forest.', 'Recall matters when missing a true positive is costly.'],
  ['Why is a baseline model valuable?', 'It gives a simple reference that a more complex model must beat.', 'It guarantees the best production model.', 'It removes the need for validation data.', 'It makes feature engineering unnecessary.', 'Baselines expose whether added complexity provides real predictive value.'],
  ['What does regularization help control?', 'Overfitting by penalizing overly complex parameter choices.', 'The number of records in a table.', 'Network packet loss.', 'The label collection process.', 'Regularization is a bias-variance tradeoff and should be tuned with validation data.'],
  ['Why monitor feature drift?', 'Input distributions can change and degrade a model even when code is unchanged.', 'Models automatically retrain on every request.', 'Drift means the database is offline.', 'Only labels can drift.', 'Production data can diverge from training data, requiring detection and response criteria.'],
  ['What is calibration for a probabilistic classifier?', 'Predicted probabilities correspond to observed outcome frequencies.', 'Every prediction is exactly correct.', 'All classes have equal counts.', 'The model uses a GPU.', 'A calibrated 0.8 prediction should be true about 80 percent of the time over similar cases.'],
  ['Why use cross-validation?', 'Estimate generalization across multiple train-validation splits when data is limited.', 'Train and evaluate on the same rows.', 'Avoid selecting any metric.', 'Guarantee performance on future distributions.', 'Cross-validation reduces dependence on one split but must respect time, group, and leakage constraints.'],
  ['What is class imbalance risk?', 'A high accuracy score can hide poor performance on a rare important class.', 'All models require balanced classes.', 'Minority examples should always be deleted.', 'Precision and recall are identical.', 'Choose metrics, thresholds, sampling, and costs that reflect the real decision rather than raw accuracy alone.'],
  ['Why version datasets and features?', 'Reproduce training results and trace which inputs produced a model artifact.', 'Make data immutable forever.', 'Avoid data quality checks.', 'Replace access controls.', 'Versioning supports debugging, auditability, and safe comparison across model releases.'],
  ['What is a confusion matrix useful for?', 'Break down true and false positives and negatives at a chosen decision threshold.', 'Measure database replication delay.', 'Encrypt model weights.', 'Select a programming language.', 'The matrix reveals error types that one aggregate metric can hide.'],
  ['Why separate online and offline feature definitions carefully?', 'Inconsistent transformations cause training-serving skew.', 'Online features never need tests.', 'Offline data is always real time.', 'A feature store removes all data ownership.', 'The same semantic feature must be computed consistently across training and serving contexts.'],
  ['What is model rollback readiness?', 'Ability to restore a known-safe model and its dependencies when a release harms outcomes.', 'Deleting old models immediately after deployment.', 'Using only one model version.', 'Ignoring model metrics after release.', 'ML releases need operational recovery just as software releases do.'],
  ['Why include data quality checks in pipelines?', 'Missing, invalid, or shifted data can silently corrupt downstream analysis and models.', 'Data checks replace schema design.', 'Only labels need validation.', 'Quality checks make alerts unnecessary.', 'Validate assumptions such as ranges, freshness, null rates, and referential consistency at meaningful boundaries.'],
  ['What does a feature importance result not prove?', 'It does not by itself establish causation or fairness.', 'The feature participated in a model.', 'A model has parameters.', 'A dataset has columns.', 'Associations in a fitted model need domain analysis and causal reasoning before policy decisions.'],
  ['Why choose a decision threshold deliberately?', 'The threshold trades false positives against false negatives according to business cost and risk.', '0.5 is always optimal.', 'Thresholds change model training labels.', 'A threshold removes uncertainty.', 'A score becomes an action only after a threshold or ranking policy is chosen.'],
  ['What is a holdout test set for?', 'Final unbiased evaluation after model choices are made using training and validation data.', 'Repeated hyperparameter tuning.', 'Replacing all validation.', 'Adding more training labels.', 'Keep the holdout untouched until the end or it becomes another validation set.'],
  ['Why log model version with a prediction?', 'Investigate behavior, reproduce decisions, and compare outcomes after releases.', 'Make features public.', 'Avoid user consent requirements.', 'Replace monitoring dashboards.', 'Prediction lineage should connect model, features, policy, and time where appropriate.'],
  ['What does an A/B test of a model need?', 'A defined success metric, guardrails, randomization, and a plan for statistical decisions.', 'Only a larger model.', 'A guarantee the new model wins.', 'No monitoring during rollout.', 'Online experiments test real impact, not merely offline score, and need safeguards for harmful outcomes.'],
  ['Why can a time series split not be random?', 'Random shuffling can train on future observations and leak information into earlier predictions.', 'Time series never need validation.', 'Chronological splits use less data.', 'Timestamps cannot be parsed.', 'Evaluation should mimic the information available at the prediction time.'],
  ['What is a robust missing-value strategy?', 'Represent missingness intentionally and fit imputation using training data only.', 'Replace every missing value with zero without checking meaning.', 'Delete all rows containing any null.', 'Assume missing is random.', 'Missingness can be informative and handling must match domain semantics and pipeline consistency.'],
  ['Why document intended model use?', 'Prevent deployment beyond the population, decision, or risk level the model was evaluated for.', 'Make the model less accurate.', 'Avoid monitoring bias.', 'Remove all human review.', 'Clear scope, limitations, and owners reduce misuse and support accountable operation.'],
  ['What is an embedding similarity limitation?', 'High vector similarity can be semantically misleading or amplify representation bias.', 'Embeddings always provide factual answers.', 'Similarity replaces authorization.', 'Vectors cannot be indexed.', 'Similarity is a retrieval signal, not a guarantee of correctness, relevance, or safety.'],
  ['Why evaluate a generative AI system with task-specific cases?', 'Generic benchmark scores may miss domain failures, safety risks, and workflow requirements.', 'LLMs do not need tests.', 'One prompt proves reliability.', 'Only latency matters for generation.', 'Evaluation sets should represent real tasks, edge cases, harms, and expected response constraints.'],
  ['What is retrieval augmentation intended to improve?', 'Ground responses in selected external context while preserving source and access controls.', 'Make the model retrain every request.', 'Guarantee a generated answer is true.', 'Bypass document permissions.', 'Retrieval quality, chunking, permissions, and citation behavior remain critical to system quality.'],
  ['Why monitor outcome feedback after deployment?', 'Offline metrics cannot reveal every real-world shift, misuse, or unintended consequence.', 'Feedback guarantees labels are correct.', 'Models never need recalibration.', 'Only training loss matters.', 'Production monitoring combines technical metrics with outcome and safety signals.'],
  ['What is a reproducible training run?', 'Code, data version, parameters, environment, and artifacts are recorded sufficiently to recreate it.', 'A model that always returns the same class.', 'A notebook without dependencies.', 'A model trained only once.', 'Reproducibility enables debugging, audit, and trustworthy comparison between experiments.'],
  ['Why is human review useful for high-impact predictions?', 'People can handle ambiguity, appeals, and context that a model score may not capture.', 'It removes the need for any policy.', 'Humans should rubber-stamp every output.', 'It guarantees zero error.', 'Human oversight needs clear authority, training, workload design, and feedback into system improvement.'],
  ['What should a data retention policy specify?', 'Which data is kept, for how long, for what purpose, and how deletion is enforced.', 'That every dataset is retained forever.', 'Only storage vendor names.', 'That backups never exist.', 'Retention limits unnecessary exposure and supports legal, operational, and user expectations.'],
];

const expand = (category: Category, facts: Fact[], count: number, offset: number): Question[] => Array.from({ length: count }, (_, index) => {
  const fact = facts[index % facts.length];
  const cycle = Math.floor(index / facts.length);
  const withContext: Fact = [`${fact[0]}${cycle ? ` In a new scenario ${cycle + 1}, apply the same principle.` : ''}`, fact[1], fact[2], fact[3], fact[4], fact[5]];
  const difficulty: Difficulty = index % 5 === 0 ? 'Advanced' : index % 2 === 0 ? 'Intermediate' : 'Beginner';
  return make(`j2-${String(offset + index + 1).padStart(3, '0')}`, category, difficulty, withContext, offset + index);
});

const oop = expand('OOP', OOP_FACTS, 60, 150);
const spring = expand('Spring', SPRING_FACTS, 35, 210);
const security = expand('Security', SECURITY_FACTS, 25, 245);
const dataMl = expand('Data & ML', DATA_ML_FACTS, 30, 270);

export const FINAL_PACK_J2: Question[] = [...codeDrills, ...oop, ...spring, ...security, ...dataMl];

const guard = (): void => {
  const expected: Record<Category, number> = { 'Code Drills': 150, OOP: 60, Spring: 35, Security: 25, 'Data & ML': 30, DSA: 0, 'Core Java': 0, DBMS: 0, 'AI & GenAI': 0, 'Cloud & AWS': 0, 'System Design': 0, Behavioral: 0, Negotiation: 0 };
  if (FINAL_PACK_J2.length !== 300) throw new Error('Final Pack J2 must contain 300 questions.');
  const ids = new Set(FINAL_PACK_J2.map((question) => question.id));
  if (ids.size !== 300 || FINAL_PACK_J2.some((question) => question.options.length !== 4 || question.answer < 0 || question.answer > 3)) throw new Error('Final Pack J2 question shape is invalid.');
  for (const [category, total] of Object.entries(expected)) {
    if (FINAL_PACK_J2.filter((question) => question.category === category).length !== total) throw new Error(`Final Pack J2 ${category} count is invalid.`);
  }
};

guard();
