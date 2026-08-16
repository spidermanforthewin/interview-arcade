import { Language, Question } from '../types';

type Fact = {
  topic: string;
  correct: string;
  distractors: [string, string, string];
  explanation: string;
};

type LanguageDrill = {
  outputCode: string;
  output: string;
  facts: Fact[];
};

const drill = (outputCode: string, output: string, facts: Fact[]): LanguageDrill => ({ outputCode, output, facts });

const DRILLS: Record<Language, LanguageDrill> = {
  Java: drill('String value = "arcade";\nSystem.out.println(value.substring(1, 4));', 'rca', [
    { topic: 'try-with-resources', correct: 'Resources declared in the header are closed automatically in reverse declaration order.', distractors: ['Resources are closed only when catch runs.', 'The JVM closes them only at process exit.', 'It works only for files, not other AutoCloseable values.'], explanation: 'try-with-resources works with AutoCloseable and closes declared resources as control leaves the statement.' },
    { topic: 'equals versus == for objects', correct: 'Use equals when you need value equality; == compares object references.', distractors: ['== always compares String contents.', 'equals compares memory addresses.', 'Both operators are interchangeable for all objects.'], explanation: 'For reference types, == compares identity while a well-implemented equals compares logical value.' },
    { topic: 'HashMap keys', correct: 'A mutable key whose equals or hashCode changes after insertion can become impossible to find.', distractors: ['HashMap recalculates all keys after every mutation.', 'Only null keys have this risk.', 'Changing a key always throws ConcurrentModificationException.'], explanation: 'HashMap chooses a bucket from the key hash at insertion time, so mutable key state breaks lookup invariants.' },
    { topic: 'checked exceptions', correct: 'A checked exception must be caught or declared when the compiler can see it may escape.', distractors: ['All RuntimeException values are checked.', 'Checked exceptions are ignored in lambda bodies.', 'Only methods in java.io may declare them.'], explanation: 'The compiler enforces handling or declaration for checked exceptions; RuntimeException subclasses are unchecked.' },
    { topic: 'streams', correct: 'A stream pipeline does no work until a terminal operation is invoked.', distractors: ['map immediately transforms the entire collection.', 'Streams always run in parallel.', 'A stream can be safely consumed repeatedly.'], explanation: 'Intermediate operations are lazy and a stream is generally single-use after a terminal operation.' }
  ]),
  JavaScript: drill('const values = [2, 3, 4];\nconsole.log(values.map((n) => n * 2).join("-"));', '4-6-8', [
    { topic: 'strict equality', correct: '=== compares without coercing the operand types.', distractors: ['=== converts both values to strings first.', '=== compares only object properties.', '=== is valid only for numbers.'], explanation: 'Strict equality avoids the coercion performed by loose equality.' },
    { topic: 'closures', correct: 'A closure can retain access to variables from its lexical scope after the outer function returns.', distractors: ['Closures copy only global variables.', 'Closures are available only in async functions.', 'A closure cannot read a let binding.'], explanation: 'Functions retain their lexical environment, which is why factory functions can hold private state.' },
    { topic: 'promise scheduling', correct: 'Promise callbacks run as microtasks after the current synchronous stack completes.', distractors: ['Promise callbacks run before the next synchronous statement.', 'They always run on a separate operating-system thread.', 'They are timers with a minimum one-second delay.'], explanation: 'The microtask queue is processed after the current call stack and before the next macrotask.' },
    { topic: 'array mutation', correct: 'Array.prototype.map returns a new array and does not mutate the original array by itself.', distractors: ['map always sorts the original array.', 'map removes falsy values.', 'map mutates each source element.'], explanation: 'map creates an output array; mutations only happen if the callback mutates referenced objects itself.' },
    { topic: 'optional chaining', correct: 'obj?.value yields undefined instead of throwing when obj is null or undefined.', distractors: ['It catches every exception thrown by value.', 'It converts null to an empty object.', 'It works only with arrays.'], explanation: 'Optional chaining short-circuits only on nullish receivers; it is not general exception handling.' }
  ]),
  TypeScript: drill('const count = (items: string[]): number => items.length;\nconsole.log(count(["a", "b", "c"]));', '3', [
    { topic: 'unknown', correct: 'An unknown value must be narrowed before it is used as a specific type.', distractors: ['unknown permits every property access.', 'unknown is identical to any.', 'unknown can only contain strings.'], explanation: 'unknown is a safe top type: code must prove what the value is before using it.' },
    { topic: 'discriminated unions', correct: 'Checking a shared literal discriminant narrows a union to the matching member.', distractors: ['A union is narrowed only with type assertions.', 'Discriminants work only for classes.', 'Literal fields are erased before type checking.'], explanation: 'A stable tag such as kind lets TypeScript narrow related fields safely.' },
    { topic: 'readonly arrays', correct: 'readonly prevents writes through that typed reference but does not deep-freeze nested objects.', distractors: ['readonly makes all nested state immutable.', 'readonly arrays cannot be iterated.', 'readonly is a JavaScript runtime lock.'], explanation: 'readonly is checked by TypeScript and is shallow unless deeper types or runtime freezing are used.' },
    { topic: 'generics', correct: 'A generic preserves the relationship between input and output types without using any.', distractors: ['Generics disable compile-time checking.', 'A generic always becomes an object at runtime.', 'Generic parameters can only be strings.'], explanation: 'Generic parameters let a function express type relationships while retaining static checking.' },
    { topic: 'strictNullChecks', correct: 'With strictNullChecks, null and undefined are excluded unless a type explicitly includes them.', distractors: ['All values silently become non-null.', 'Optional properties become required.', 'The setting changes JavaScript null behavior at runtime.'], explanation: 'This compiler setting makes nullability explicit in the type system.' }
  ]),
  Python: drill('values = [1, 2, 3]\nprint("-".join(str(n * 2) for n in values))', '2-4-6', [
    { topic: 'default function arguments', correct: 'A mutable default is created once, so mutating it can leak state across calls.', distractors: ['Python copies mutable defaults for each call.', 'Only tuple defaults persist.', 'Defaults are evaluated after every return.'], explanation: 'Default argument expressions are evaluated when the function is defined, not once per call.' },
    { topic: 'generator expressions', correct: 'A generator expression computes values lazily as they are requested.', distractors: ['It always builds a list first.', 'It can be indexed like a list.', 'It runs only in async functions.'], explanation: 'Generators yield values on demand and are useful when a full materialized collection is unnecessary.' },
    { topic: 'is versus ==', correct: 'Use == for value equality and is for identity checks such as x is None.', distractors: ['is compares string contents.', '== checks object identity only.', 'Both force deep copies before comparison.'], explanation: 'Identity asks whether two references name the same object; equality asks whether their values compare equal.' },
    { topic: 'context managers', correct: 'A with statement guarantees __exit__ runs when leaving the block, even when an exception occurs.', distractors: ['with suppresses every exception automatically.', 'with is valid only for file objects.', 'with commits a database transaction unconditionally.'], explanation: 'Context managers provide deterministic setup and cleanup; they may choose whether to suppress an exception.' },
    { topic: 'dictionary lookup', correct: 'dict.get(key, default) avoids KeyError and returns the supplied default for a missing key.', distractors: ['get inserts the key automatically.', 'get raises KeyError for missing keys.', 'get sorts the dictionary before lookup.'], explanation: 'get is a non-mutating lookup helper with an optional fallback value.' }
  ]),
  'C#': drill('var values = new[] { 1, 2, 3 };\nConsole.WriteLine(values.Sum());', '6', [
    { topic: 'using declarations', correct: 'A using declaration disposes its resource at the end of the enclosing scope.', distractors: ['It disposes only after garbage collection.', 'It imports a namespace.', 'It is valid only for streams.'], explanation: 'using provides deterministic disposal for IDisposable resources.' },
    { topic: 'async Task', correct: 'An async method should usually return Task or Task<T> so callers can await completion and faults.', distractors: ['async methods must return void.', 'Task starts a new OS thread by itself.', 'await blocks the UI thread until I/O ends.'], explanation: 'Task represents asynchronous completion; async void is mainly for event handlers.' },
    { topic: 'record types', correct: 'A record is designed for value-oriented equality based on its declared data.', distractors: ['Records cannot contain methods.', 'Records always allocate on the stack.', 'Records use reference equality only.'], explanation: 'Records provide value semantics by default while still supporting behavior.' },
    { topic: 'IEnumerable deferred execution', correct: 'Many LINQ operators over IEnumerable execute when enumerated, not when the query is declared.', distractors: ['Every LINQ operator eagerly materializes a list.', 'Queries can only enumerate once.', 'LINQ ignores source mutations.'], explanation: 'Deferred execution affects when work happens and can observe later source changes.' },
    { topic: 'nullable reference types', correct: 'Nullable reference annotations help the compiler warn about possible null dereferences.', distractors: ['They make null impossible at runtime.', 'They convert all nulls to empty strings.', 'They apply only to value types.'], explanation: 'The feature is static analysis guidance; runtime null remains possible.' }
  ]),
  'C++': drill('#include <iostream>\n#include <vector>\nint main() { std::vector<int> v{2, 4, 6}; std::cout << v.size(); }', '3', [
    { topic: 'RAII', correct: 'A resource owned by an object should be acquired and released through that object\'s lifetime.', distractors: ['Resources should always be released manually at program exit.', 'RAII works only for heap memory.', 'Constructors cannot acquire resources.'], explanation: 'RAII ties cleanup to destructors, which also run during stack unwinding.' },
    { topic: 'const references', correct: 'Passing a large object by const reference can avoid copying while preventing mutation through that parameter.', distractors: ['const references always copy the object.', 'A const reference cannot bind to a temporary.', 'const makes the source object globally immutable.'], explanation: 'A const reference aliases the value without allowing mutation through that alias.' },
    { topic: 'move semantics', correct: 'std::move casts to an rvalue expression; it does not itself move data.', distractors: ['std::move always allocates a new buffer.', 'std::move destroys its argument immediately.', 'std::move is a thread synchronization primitive.'], explanation: 'The move constructor or move assignment performs the actual transfer when selected.' },
    { topic: 'vector invalidation', correct: 'A vector reallocation can invalidate pointers, references, and iterators to its elements.', distractors: ['vector iterators are never invalidated.', 'Only map iterators can be invalidated.', 'Calling size invalidates all references.'], explanation: 'Growth that relocates the underlying storage invalidates references into that storage.' },
    { topic: 'virtual destructors', correct: 'A polymorphic base class should normally have a virtual destructor when deleting through a base pointer.', distractors: ['Virtual destructors prevent inheritance.', 'Only stack objects need virtual destructors.', 'Destructors cannot be virtual.'], explanation: 'Without a virtual destructor, deleting via a base pointer can skip derived cleanup.' }
  ]),
  SQL: drill('SELECT COUNT(*)\nFROM (VALUES (1), (2), (3)) AS scores(value);', '3', [
    { topic: 'LEFT JOIN filtering', correct: 'A predicate on the right table in WHERE can remove unmatched rows and effectively turn a LEFT JOIN into an inner join.', distractors: ['WHERE is evaluated before every join.', 'LEFT JOIN always preserves rows regardless of WHERE.', 'Right-table predicates must be written only in SELECT.'], explanation: 'Put a right-side matching condition in ON when unmatched left rows must remain.' },
    { topic: 'window functions', correct: 'A window function computes over related rows without collapsing them into one row per group.', distractors: ['Window functions always require GROUP BY.', 'They can only return one row.', 'They permanently sort the table.'], explanation: 'The OVER clause defines the window while preserving the result-row detail.' },
    { topic: 'NULL comparison', correct: 'Use IS NULL to test for null; = NULL evaluates to unknown rather than true.', distractors: ['= NULL is the preferred null test.', 'NULL equals every value.', 'NULL is stored as an empty string.'], explanation: 'SQL uses three-valued logic, so ordinary equality is not a null test.' },
    { topic: 'transaction isolation', correct: 'Higher isolation can reduce anomalies but may add blocking, retries, or lower concurrency.', distractors: ['Serializable isolation has no cost.', 'Isolation changes a table\'s schema.', 'Read committed guarantees no concurrent changes.'], explanation: 'Isolation is a concurrency tradeoff, not a universal free correctness switch.' },
    { topic: 'composite indexes', correct: 'A composite B-tree index is most useful when queries constrain its leading columns.', distractors: ['Column order never matters in composite indexes.', 'Indexes automatically speed every query.', 'Composite indexes cannot support sorting.'], explanation: 'Index ordering determines which predicate and ordering patterns can use it efficiently.' }
  ]),
  Go: drill('package main\nimport "fmt"\nfunc main() { values := []int{2, 4, 6}; fmt.Println(len(values)) }', '3', [
    { topic: 'goroutines', correct: 'Starting a goroutine does not guarantee when it will run relative to the caller.', distractors: ['A goroutine always runs before the next statement.', 'Every goroutine has its own process.', 'Goroutines cannot block.'], explanation: 'Scheduling is managed by the Go runtime, so synchronization is required for ordering.' },
    { topic: 'channels', correct: 'Receiving from a closed channel yields remaining buffered values, then the zero value with ok set to false.', distractors: ['A closed channel always panics on receive.', 'Closing a channel deletes all buffered values.', 'Only receivers may close a channel.'], explanation: 'The sender-side owner normally closes a channel; the two-value receive distinguishes closure.' },
    { topic: 'defer', correct: 'Deferred calls run in last-in, first-out order when the surrounding function returns.', distractors: ['defer runs immediately after its line.', 'defer runs only after a panic.', 'defer calls run first-in, first-out.'], explanation: 'defer is useful for cleanup because calls are stacked and executed during function return.' },
    { topic: 'interfaces', correct: 'A type satisfies an interface implicitly by implementing its method set.', distractors: ['Types must declare implements explicitly.', 'Interfaces can contain only one method.', 'Only structs can satisfy interfaces.'], explanation: 'Go uses structural interface satisfaction rather than a declaration keyword.' },
    { topic: 'slice capacity', correct: 'append may allocate a new backing array when a slice lacks capacity.', distractors: ['append never allocates.', 'append always mutates every alias.', 'Slice capacity is identical to length.'], explanation: 'Whether aliases observe an append depends on available capacity and the resulting backing array.' }
  ]),
  Kotlin: drill('val names = listOf("Ada", "Lin")\nprintln(names.joinToString("/"))', 'Ada/Lin', [
    { topic: 'null safety', correct: 'A nullable type such as String? requires a null-safe operation or an explicit check before ordinary member access.', distractors: ['Nullable and non-null types behave identically.', 'The compiler converts null to an empty string.', 'Only collections may be nullable.'], explanation: 'Kotlin makes nullability part of the type and prevents unsafe access by default.' },
    { topic: 'data classes', correct: 'A data class generates value-oriented functions such as equals, hashCode, and copy from primary-constructor properties.', distractors: ['Data classes cannot have methods.', 'Data classes use identity equality only.', 'Data classes are mutable by definition.'], explanation: 'Data classes reduce boilerplate while their properties can still be val or var.' },
    { topic: 'coroutines', correct: 'A suspend function can suspend without blocking the underlying thread when used with a suitable dispatcher.', distractors: ['suspend creates a new thread for every call.', 'suspend functions cannot return values.', 'Coroutines remove the need for cancellation.'], explanation: 'Suspension is cooperative; structured concurrency and cancellation still matter.' },
    { topic: 'sealed classes', correct: 'A when expression over a sealed hierarchy can be exhaustively checked when all subclasses are known.', distractors: ['Sealed classes cannot have subclasses.', 'when never checks exhaustiveness.', 'Sealed classes are the same as enums in all cases.'], explanation: 'A sealed hierarchy limits where direct subclasses are declared, enabling safer branching.' },
    { topic: 'collections', correct: 'A read-only List interface does not guarantee that the underlying collection cannot be mutated elsewhere.', distractors: ['List is always deeply immutable.', 'Read-only collections cannot be iterated.', 'MutableList and List are runtime-identical guarantees.'], explanation: 'Read-only is an interface view; true immutability depends on the actual implementation and aliases.' }
  ]),
  Dart: drill('void main() { final values = [1, 2, 3]; print(values.length); }', '3', [
    { topic: 'sound null safety', correct: 'A non-nullable Dart type cannot hold null unless it is declared with a question mark.', distractors: ['All Dart variables start as null.', 'Null safety changes values to empty strings.', 'Only class fields can be nullable.'], explanation: 'Nullability is expressed in the type system, for example String versus String?.' },
    { topic: 'final versus const', correct: 'final is assigned once at runtime, while const requires a compile-time constant value.', distractors: ['const is mutable after construction.', 'final requires a compile-time literal.', 'They are identical keywords.'], explanation: 'Both prevent reassignment, but const participates in compile-time canonicalization.' },
    { topic: 'Futures', correct: 'await pauses the async function until a Future completes without blocking the event loop.', distractors: ['await blocks every isolate.', 'await can only be used in constructors.', 'Future values complete synchronously only.'], explanation: 'Async suspension lets the event loop continue processing other work.' },
    { topic: 'late variables', correct: 'late promises initialization before first read; reading it before assignment throws at runtime.', distractors: ['late initializes every value to null.', 'late makes a variable compile-time constant.', 'late allows multiple declarations.'], explanation: 'late defers initialization but does not remove the requirement to initialize before use.' },
    { topic: 'isolates', correct: 'Dart isolates do not share mutable memory and communicate by message passing.', distractors: ['Isolates share every global variable.', 'Isolates are only aliases for threads.', 'Isolates cannot send values.'], explanation: 'Isolation avoids shared-memory races; communication occurs through ports.' }
  ]),
  Swift: drill('let scores = [2, 4, 6]\nprint(scores.reduce(0, +))', '12', [
    { topic: 'optionals', correct: 'An optional must be unwrapped safely or transformed before it is used as its wrapped value.', distractors: ['Optionals are always empty strings.', 'Force unwrap never traps.', 'Only integers can be optional.'], explanation: 'Optionals model absence; force unwrapping a nil value triggers a runtime trap.' },
    { topic: 'value types', correct: 'Structs have value semantics, so assignment normally copies the value rather than sharing mutable identity.', distractors: ['Structs always share reference identity.', 'Classes are value types.', 'Structs cannot contain methods.'], explanation: 'Swift structs are value types, although copy-on-write may optimize physical copying.' },
    { topic: 'ARC cycles', correct: 'A strong reference cycle can prevent deallocation, so one direction often needs weak or unowned semantics.', distractors: ['ARC collects every cycle automatically.', 'weak creates a strong reference.', 'Only structs can form cycles.'], explanation: 'Automatic reference counting cannot reclaim a cycle that remains strongly reachable only within itself.' },
    { topic: 'protocol extensions', correct: 'Protocol extensions can provide default implementations for protocol requirements.', distractors: ['Extensions can add stored properties to any type.', 'Protocols cannot have requirements.', 'Extensions replace all conforming implementations.'], explanation: 'A conforming type can use the default or provide its own implementation.' },
    { topic: 'async await', correct: 'A Task can be cancelled cooperatively; cancellation does not forcibly stop arbitrary synchronous work.', distractors: ['Cancellation always kills the process.', 'async functions cannot throw.', 'Tasks always run serially on the main thread.'], explanation: 'Code should check cancellation or call APIs that honor it.' }
  ]),
  PHP: drill('$values = [2, 3, 4];\necho array_sum($values);', '9', [
    { topic: 'strict comparisons', correct: '=== compares both value and type, avoiding the coercion used by ==.', distractors: ['=== always converts operands to strings.', '=== compares array lengths only.', '=== is valid only for integers.'], explanation: 'Strict comparisons help avoid surprising type-juggling behavior.' },
    { topic: 'prepared statements', correct: 'Parameterized queries keep data separate from SQL structure and help prevent injection.', distractors: ['Escaping is unnecessary with user input.', 'Prepared statements make every query faster.', 'Placeholders can safely replace SQL identifiers.'], explanation: 'Bind values rather than concatenating them; dynamic identifiers require a separate allowlist strategy.' },
    { topic: 'exceptions', correct: 'A finally block runs after try and catch flow whether or not an exception was handled.', distractors: ['finally runs only when no exception occurs.', 'finally can never return.', 'finally is executed before try.'], explanation: 'finally is suited to cleanup, though control-flow statements inside it should be avoided.' },
    { topic: 'arrays', correct: 'PHP arrays are ordered maps, so numeric-looking keys and insertion behavior deserve deliberate handling.', distractors: ['PHP arrays are fixed-size vectors only.', 'PHP arrays cannot use string keys.', 'All arrays are automatically sorted.'], explanation: 'PHP arrays support keyed and sequential access but are not equivalent to a compact C-style array.' },
    { topic: 'password storage', correct: 'Use password_hash and password_verify rather than storing a fast hash of a password directly.', distractors: ['MD5 is appropriate for passwords.', 'Passwords should be encrypted with a reversible key only.', 'A password needs no salt.'], explanation: 'The password APIs use deliberately slow password-hashing algorithms and manage salts correctly.' }
  ]),
  Ruby: drill('values = [2, 3, 4]\nputs values.map { |n| n * 2 }.join("-")', '4-6-8', [
    { topic: 'symbols', correct: 'Symbols are immutable identifier-like values commonly used as stable keys.', distractors: ['Symbols are mutable strings.', 'Symbols are numbers only.', 'Symbols cannot be hash keys.'], explanation: 'Symbols are useful for identifiers and typically avoid repeatedly allocating equivalent key strings.' },
    { topic: 'blocks', correct: 'A method can receive a block and yield to it, allowing the caller to supply behavior.', distractors: ['Blocks cannot receive arguments.', 'yield creates a new process.', 'Only classes can use blocks.'], explanation: 'Blocks are closures passed to methods and are central to Ruby iteration APIs.' },
    { topic: 'nil safety', correct: 'The safe navigation operator &. returns nil rather than calling a method on a nil receiver.', distractors: ['&. catches every raised exception.', '&. converts nil to false.', '&. works only with arrays.'], explanation: 'Safe navigation only short-circuits on nil; errors from a non-nil call still propagate.' },
    { topic: 'enumerators', correct: 'Calling each without a block returns an Enumerator that can be chained or consumed later.', distractors: ['each without a block always raises.', 'Enumerators immediately mutate collections.', 'Enumerators can never be lazy.'], explanation: 'Enumerators support external iteration and compose with methods such as lazy.' },
    { topic: 'exception rescue', correct: 'Rescue the most specific expected exception rather than swallowing StandardError broadly.', distractors: ['A bare rescue is best for every failure.', 'Rescue prevents ensure from running.', 'Exceptions are only for syntax errors.'], explanation: 'Narrow rescue clauses preserve observability and avoid hiding programming errors.' }
  ]),
  Rust: drill('fn main() { let values = vec![2, 4, 6]; println!("{}", values.len()); }', '3', [
    { topic: 'borrowing', correct: 'Multiple immutable references are allowed, or one mutable reference, but not both at the same time.', distractors: ['Mutable and immutable aliases are always safe together.', 'References always transfer ownership.', 'Borrowing allocates a heap copy.'], explanation: 'Rust uses this aliasing rule to prevent data races and invalid mutation.' },
    { topic: 'ownership moves', correct: 'Assigning a non-Copy value can move ownership, making the original binding unusable.', distractors: ['Every assignment deep-copies values.', 'Moves are runtime garbage collection.', 'Only integers can be moved.'], explanation: 'Ownership moves are tracked at compile time; Clone is explicit when duplication is intended.' },
    { topic: 'Result handling', correct: 'Use Result and the ? operator to propagate an error when the enclosing function returns a compatible Result.', distractors: ['? silently discards all errors.', '? converts an error into a panic.', 'Result cannot contain a success value.'], explanation: 'The ? operator returns early on Err and unwraps the Ok value on the success path.' },
    { topic: 'lifetimes', correct: 'Lifetime annotations describe relationships between references; they do not extend a value\'s lifetime.', distractors: ['A lifetime annotation allocates memory.', 'Lifetimes run at runtime only.', 'Every function needs explicit lifetime annotations.'], explanation: 'The borrow checker uses lifetimes to prove references cannot outlive their referents.' },
    { topic: 'interior mutability', correct: 'RefCell enforces borrowing rules at runtime and can panic if they are violated.', distractors: ['RefCell removes all borrowing rules.', 'RefCell is automatically thread-safe.', 'RefCell values are always immutable.'], explanation: 'RefCell trades compile-time checks for runtime checks in single-threaded ownership patterns.' }
  ]),
  C: drill('#include <stdio.h>\nint main(void) { int values[] = {2, 4, 6}; printf("%d", values[1]); }', '4', [
    { topic: 'array decay', correct: 'When passed to a function, an array parameter is treated as a pointer and loses its length information.', distractors: ['sizeof always returns the original array size in a function.', 'Arrays pass by value by default.', 'Arrays cannot be passed to functions.'], explanation: 'Pass the element count explicitly or carry it in a separate structure.' },
    { topic: 'malloc ownership', correct: 'Memory returned by malloc must be released with free exactly once after its final use.', distractors: ['malloc memory is freed automatically at scope exit.', 'free can be called repeatedly safely.', 'Only stack memory needs free.'], explanation: 'Manual allocation requires clear ownership to avoid leaks, double frees, and use-after-free errors.' },
    { topic: 'string termination', correct: 'A C string needs a terminating null byte so string functions know where it ends.', distractors: ['C strings store their length in every buffer.', 'A newline terminates every C string.', 'String literals never include a terminator.'], explanation: 'The zero byte terminator is required by standard C string APIs.' },
    { topic: 'undefined behavior', correct: 'Reading outside an array bounds is undefined behavior, even if it seems to work in a test.', distractors: ['Out-of-bounds reads always return zero.', 'The compiler inserts a standard bounds exception.', 'It is defined if the memory was allocated.'], explanation: 'Undefined behavior has no portable guarantee and can be optimized unpredictably.' },
    { topic: 'const pointers', correct: 'const int *p prevents mutation of the pointed-to int through p, while int * const p prevents reassigning p.', distractors: ['Both declarations mean the same thing.', 'const applies only at runtime.', 'Pointers cannot be const.'], explanation: 'Placement of const determines whether the pointee, pointer binding, or both are protected.' }
  ]),
  Scala: drill('val values = List(2, 3, 4)\nprintln(values.map(_ * 2).mkString("-"))', '4-6-8', [
    { topic: 'val versus var', correct: 'val prevents rebinding a name, while var permits rebinding; object mutability is a separate concern.', distractors: ['val always makes nested state immutable.', 'var values cannot be read.', 'val is a runtime lock.'], explanation: 'An immutable binding can still reference a mutable object unless the object itself is immutable.' },
    { topic: 'Options', correct: 'Option represents a value that may be absent and encourages map, fold, or pattern matching instead of null checks.', distractors: ['Option always contains a value.', 'Option is identical to an exception.', 'Option can hold only numbers.'], explanation: 'Some and None make absence explicit in the type system.' },
    { topic: 'case classes', correct: 'A case class provides useful value-style features such as pattern matching support and generated equality.', distractors: ['Case classes cannot have methods.', 'Case classes always use reference equality.', 'Case classes must be mutable.'], explanation: 'Case classes are concise data modeling tools but can still contain behavior.' },
    { topic: 'collections', correct: 'Scala immutable collections return a new collection for updates rather than mutating the original.', distractors: ['Immutable collections cannot be iterated.', 'All Scala collections are mutable.', 'An update always changes every alias.'], explanation: 'Persistent collection implementations share structure efficiently while preserving prior values.' },
    { topic: 'Futures', correct: 'A Future represents a computation that may complete later; callbacks should avoid blocking execution contexts.', distractors: ['Future always runs on the caller thread.', 'Future results can be read synchronously without waiting.', 'Future prevents exceptions.'], explanation: 'Execution contexts schedule asynchronous work and can be starved by blocking callbacks.' }
  ]),
  R: drill('values <- c(2, 3, 4)\nprint(sum(values))', '9', [
    { topic: 'vector recycling', correct: 'R can recycle a shorter vector in elementwise operations, which should be used deliberately because uneven lengths warn.', distractors: ['Vectors are never recycled.', 'Recycling always throws an error.', 'Only character vectors recycle.'], explanation: 'Recycling is convenient but can hide shape mistakes when lengths are not compatible.' },
    { topic: 'NA handling', correct: 'Many summary functions need na.rm = TRUE when missing values should be excluded.', distractors: ['NA is always treated as zero.', 'NA is the same as an empty string.', 'na.rm deletes the source data.'], explanation: 'Without removal, NA often propagates through arithmetic and summaries.' },
    { topic: 'data frame indexing', correct: 'Using drop = FALSE preserves a data frame structure when selecting a single column by bracket indexing.', distractors: ['drop = FALSE removes missing rows.', 'drop = FALSE sorts the columns.', 'Single-column selections always preserve data frames.'], explanation: 'R may simplify a one-column data frame to a vector unless simplification is disabled.' },
    { topic: 'factors', correct: 'Factors store categorical levels and should not be treated as raw numeric codes without checking their levels.', distractors: ['Factors are always numeric vectors.', 'Factors cannot have labels.', 'Factors automatically sort data frames.'], explanation: 'The internal integer representation maps to levels and can mislead careless numeric conversion.' },
    { topic: 'copy-on-modify', correct: 'R often uses copy-on-modify semantics, but large-data performance still requires measuring allocations.', distractors: ['Every assignment always copies eagerly.', 'Objects are never copied.', 'R guarantees zero-copy updates.'], explanation: 'Implementation details and sharing determine when copies occur, so profiling matters for large objects.' }
  ])
};

const QUOTAS: Record<Language, number> = {
  Java: 30, JavaScript: 30, TypeScript: 26, Python: 31, 'C#': 26, 'C++': 26, SQL: 24, Go: 24,
  Kotlin: 10, Dart: 9, Swift: 9, PHP: 9, Ruby: 9, Rust: 10, C: 9, Scala: 9, R: 9
};

const contexts = [
  'During a code review, which statement is accurate about',
  'For an interview implementation, what should you rely on for',
  'A bug report involves',
  'Which design decision is safest when working with',
  'What should a candidate explain about'
];

const buildQuestion = (id: string, language: Language, fact: Fact, variant: number): Question => {
  const mode = variant % 3;
  const [first, second, third] = fact.distractors;
  const options = mode === 0 ? [fact.correct, first, second, third] : mode === 1 ? [second, fact.correct, third, first] : [third, first, fact.correct, second];
  const answer = mode;
  return {
    id,
    category: 'Code Drills',
    difficulty: variant % 5 === 0 ? 'Advanced' : variant % 2 === 0 ? 'Beginner' : 'Intermediate',
    language,
    format: mode === 0 ? 'code_choice' : mode === 1 ? 'bug_hunt' : 'complexity',
    prompt: `${contexts[variant % contexts.length]} ${fact.topic} in ${language}?`,
    options,
    answer,
    explanation: fact.explanation
  };
};

const makeBatch = (): Question[] => {
  const questions: Question[] = [];
  let serial = 1;
  (Object.keys(QUOTAS) as Language[]).forEach((language) => {
    const entry = DRILLS[language];
    const id = () => `lh-${String(serial++).padStart(3, '0')}`;
    questions.push({
      id: id(), category: 'Code Drills', difficulty: 'Beginner', language, format: 'output_prediction',
      prompt: `What does this ${language} program print?`,
      code: entry.outputCode,
      options: [entry.output, '0', 'undefined', 'A runtime error'], answer: 0,
      explanation: `The expression evaluates to ${entry.output} with the values shown.`
    });
    for (let index = 1; index < QUOTAS[language]; index += 1) {
      questions.push(buildQuestion(id(), language, entry.facts[(index - 1) % entry.facts.length], index));
    }
  });
  return questions;
};

export const LANGUAGE_BATCH_H = makeBatch();

if (LANGUAGE_BATCH_H.length !== 300) {
  throw new Error(`LANGUAGE_BATCH_H must contain exactly 300 questions; found ${LANGUAGE_BATCH_H.length}.`);
}
