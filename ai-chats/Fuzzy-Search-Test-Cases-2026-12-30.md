# Fuzzy Search Test Cases

## User (2026-12-30 17:37 GMT+5:30)

in my filesure project give me test cases to check for fuzzy search

## Assistant (2026-12-30 17:37 GMT+5:30)

For your **FileSure project**, which contains 600 fictional Indian companies, test fuzzy search across:

- Current company name (`name`)
- Previous company name (`old_name`)
- CIN / Company Number (`company_number`)
- Spelling mistakes and character mismatches
- State and company-status filters

Below are test cases you can directly enter into your search bar to check whether fuzzy search is actually working.

#### 1. Typo and spelling mistake tests

These are the most important tests. Your search should return the correct company even when the user makes spelling mistakes.

| Search input | Expected behaviour |
|---|---|
| `Tata` | Find Tata companies |
| `Tataa` | Find Tata companies |
| `Tta` | Find Tata companies |
| `Tatta` | Find Tata companies |
| `Reliace` | Find Reliance |
| `Relaince` | Find Reliance |
| `Relience` | Find Reliance |
| `Mahindraa` | Find Mahindra |
| `Adiddas` | Find Adidas, if present |
| `Infosyss` | Find Infosys |
| `Wiproo` | Find Wipro |
| `Hindustan` | Find matching Hindustan companies |

#### 2. Missing, extra and swapped characters

| Search input | Error being tested |
|---|---|
| `Microsft` | Missing character |
| `Gooogle` | Extra character |
| `Amazno` | Swapped characters |
| `Samsng` | Missing character |
| `Paytmx` | Extra character |
| `Flipkartt` | Extra character |
| `Bharat` | Partial company name |
| `HDFC` | Abbreviation / partial match |
| `ICIC` | Partial match |

#### 3. Previous company name tests

Your application should also find companies using their previous names.

| Search input | Expected behaviour |
|---|---|
| Exact previous company name | Return corresponding company |
| Misspelled previous name | Return corresponding company |
| Partial previous name | Return matching company |
| Previous name with extra spaces | Still find company |
| Previous name with different capitalization | Still find company |

**Important:** When a company is found using its previous name, the result should display its CURRENT company name prominently, not the previous name as the main title.

#### 4. Case sensitivity and spacing tests

| Search input | Expected behaviour |
|---|---|
| `TATA` | Same results as `tata` |
| `tata` | Same results as `Tata` |
| `TaTa` | Same results |
| ` Tata ` | Ignore surrounding spaces |
| `Tata Motors` | Find exact company |
| `TataMotors` | Ideally find company |
| `Tata  Motors` | Handle multiple spaces |
| `Tata-Motors` | Test punctuation normalization |

#### 5. CIN / Company Number tests

CIN matching should be more precise than fuzzy company-name matching.

| Search input | Expected behaviour |
|---|---|
| Exact CIN | Return exact company |
| CIN in lowercase | Return exact company |
| CIN with surrounding spaces | Return exact company |
| First 5 characters of CIN | Partial match, if supported |
| Last 5 characters of CIN | Partial match, if supported |
| Incorrect CIN character | Should not confidently return an unrelated company |
| Random CIN | No results |

Use actual CINs from your CSV for these tests.

#### 6. Negative and edge-case tests

These tests check whether your application produces incorrect results.

| Search input | Expected behaviour |
|---|---|
| `xyzabcdefgh` | No results |
| `123456789999` | No results unless it matches a supported identifier |
| `!!!!!!!!` | No crash |
| `@@@###` | No crash |
| Empty input | Show default state / all companies |
| Spaces only | Show default state |
| Very long random text | No crash or UI freeze |
| `a` | Handle short query appropriately |
| `.` | No crash |
| `null` | Search as text, not an application error |

#### 7. Search + filter combination tests

Your project also supports state and company-status filters. Test them together with fuzzy search.

| Search | State filter | Status filter | Expected |
|---|---|---|---|
| `Reliace` | Maharashtra | Active | Matching Maharashtra active companies |
| `Tataa` | Delhi | All | Matching Delhi companies |
| `Infosyss` | Karnataka | Active | Matching Karnataka active companies |
| `Mahindraa` | All | Inactive | Matching inactive companies |
| `xyz` | All | Active | No results |

#### 8. Ranking tests

These tests are especially important if you're using Fuse.js.

Suppose your dataset contains:

- Tata Motors Limited
- Tata Steel Limited
- Tata Consultancy Services Limited
- Reliance Industries Limited

Try these searches:

| Query | Expected ranking |
|---|---|
| `Tata Motors` | Tata Motors first |
| `Tata Steel` | Tata Steel first |
| `Reliance Industries` | Reliance Industries first |
| `Tata Motor` | Tata Motors near the top |
| `Relince Ind` | Reliance Industries near the top |

The closest match should rank higher than loosely related companies.

---

#### 9. Final acceptance checklist

{@body const checks = ["Correctly finds companies with one missing character","Correctly finds companies with extra characters","Correctly handles swapped characters","Search is case-insensitive","Ignores unnecessary spaces","Finds companies using previous names","Displays current company name for previous-name matches","Exact CIN match takes priority","Does not return unrelated companies for random queries","State filter works with fuzzy search","Status filter works with fuzzy search","Correct matches appear before weaker matches","No crashes with special characters","No UI freeze with very long queries","Search works smoothly across all 600 records"]}
{@body const [done,setDone] = DIL.useState([])}
<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Testing progress**
    <badge color={done.length===checks.length?"success":"info"}>{done.length}/{checks.length} passed</badge>
  </row>
  <box background="surface-tertiary" height="7px" radius="full" clip>
    <box background="#16A34A" height="7px" radius="full" width={`${done.length/checks.length*100}%`}/>
  </box>
  {#each checks as c,i}
    <checkbox key={i} checked={done.includes(i)} onChange={v=>setDone(old=>v?[...old,i]:old.filter(x=>x!==i))}>{c}</checkbox>
  {/each}
  <button block color="secondary" variant="outline" onClick={()=>setDone([])}>Reset checklist</button>
</box>

**One important thing:** Don't just check whether search returns *some* result. Check whether it returns the correct company and ranks it appropriately. A fuzzy search that returns unrelated companies for every typo is not working correctly.

I would also recommend testing with actual company names and CINs from your 600-company CSV rather than relying entirely on these illustrative names. <MemoryCite />

## User (2026-12-30 17:37 GMT+5:30)

fuzzy search is not working at all give me prompt to fix all the test cases u gave and in genersal

## Assistant (2026-12-30 17:37 GMT+5:30)

Copy this prompt and give it to your AI coding agent (Antigravity / Cursor). It instructs the agent to **investigate the existing implementation, identify the root cause, and fix fuzzy search completely**, rather than simply changing the search threshold until some results appear.

<WritingBlock id="63821" variant="standard"># TASK: Completely Fix and Improve FileSure Fuzzy Search

The fuzzy search functionality in my FileSure project is currently not working properly. In many cases, it fails to find companies even when the search query contains only minor spelling mistakes.

I want you to investigate the existing codebase, identify the actual root cause, and implement a robust, production-quality fuzzy search system.

**IMPORTANT: Do not just modify the search threshold or add random conditions to make test cases pass. Understand the existing architecture and fix the underlying problem.**

#### 1. First, investigate the existing implementation

Before changing anything:

- Identify which library or algorithm is currently used for fuzzy search (Fuse.js, custom implementation, etc.).
- Locate the search component, search functions, data processing logic, and company dataset.
- Understand how company names, previous names, CINs, states, and company statuses are stored.
- Check whether the search index is correctly initialized.
- Verify that the correct fields are indexed.
- Check whether the search function is actually called when the user types.
- Investigate debounce, state updates, filtering, sorting, and asynchronous data-loading issues.
- Check whether search results are accidentally being filtered out by other conditions.
- Check for incorrect field mappings, undefined values, null values, and case-sensitive comparisons.

Do not assume the problem is in Fuse.js itself.

#### 2. Implement proper fuzzy search

The search must support:

**A. Typographical errors**
- Tata → Tataa
- Tta → Tata
- Tatta → Tata
- Reliace → Reliance
- Relaince → Reliance
- Relience → Reliance
- Mahindraa → Mahindra
- Infosyss → Infosys
- Wiproo → Wipro
- Microsft → Microsoft
- Gooogle → Google
- Amazno → Amazon
- Samsng → Samsung

**B. Missing, extra and swapped characters**
- Missing characters
- Extra characters
- Incorrect characters
- Adjacent swapped characters
- Multiple spelling mistakes
- Partial company names

**C. Text normalization**
- Case-insensitive matching.
- Ignore leading and trailing spaces.
- Handle multiple spaces.
- Handle hyphens and punctuation consistently.
- Handle minor differences in formatting.
- Support partial words and multi-word company names.

#### 3. Search across all relevant company fields

The search must support:

1. Current company name.
2. Previous company name.
3. CIN / Company Identification Number.
4. Other existing searchable company identifiers, if available.

Previous company name matching is particularly important.

For example, if the user searches using an old company name, the system should still find the correct company and display its current registered name as the primary result.

Do not remove or overwrite existing company data.

#### 4. Implement intelligent result ranking

Results must be ranked by relevance.

Use this priority:

1. Exact current company name match.
2. Exact CIN match.
3. Exact previous company name match.
4. Current company name prefix match.
5. Strong fuzzy current company name match.
6. Previous company name fuzzy match.
7. Partial or weaker matches.

Adjust this priority appropriately for the actual data structure.

Do not allow weak fuzzy matches to appear above strong exact matches.

Avoid duplicate company results when the same company matches through multiple fields.

#### 5. Improve search accuracy

- Configure an appropriate fuzzy matching threshold.
- Support typo tolerance without producing excessive false positives.
- Handle short queries carefully.
- Avoid returning unrelated companies for random inputs.
- Do not return results for meaningless punctuation-only searches.
- Handle empty queries correctly.
- Handle queries containing numbers and alphanumeric identifiers.
- Ensure exact CIN matches are prioritized and not confused with company-name similarity.

Do not simply make the threshold extremely permissive.

#### 6. Search and filter compatibility

Fuzzy search must work correctly with all existing filters:

- State filter.
- Company status filter.
- Any other filters currently available.

Test combinations of fuzzy search and filters.

For example:
- Reliace + Maharashtra + Active.
- Tataa + Delhi + All.
- Infosyss + Karnataka + Active.
- Mahindraa + All states + Inactive.

Search and filters must work together without resetting each other unexpectedly.

#### 7. Performance and reliability

The dataset currently contains approximately 600 fictional Indian companies.

Ensure:

- Search works across the complete dataset.
- The search index is not unnecessarily rebuilt on every keystroke.
- Search is responsive while typing.
- No unnecessary repeated computations.
- No infinite rendering loops.
- No browser freezing.
- No crashes from null or missing fields.
- No race conditions from asynchronous search.
- Proper debounce if needed.
- Correct handling of dynamically loaded company data.

Do not sacrifice accuracy for performance.

#### 8. Mandatory test suite

Create and execute automated tests for:

- Exact company name matching.
- One-character typo.
- Multiple-character typo.
- Missing character.
- Extra character.
- Swapped characters.
- Partial company name.
- Previous company name matching.
- Case-insensitive matching.
- Leading/trailing spaces.
- Multiple spaces.
- Hyphen and punctuation handling.
- Exact CIN.
- Incorrect CIN.
- Random nonexistent company name.
- Special characters.
- Empty query.
- Very short query.
- Long query.
- Search combined with state filter.
- Search combined with status filter.
- Search combined with both filters.
- Duplicate prevention.
- Correct result ranking.

Use actual records from the project's dataset wherever possible. Do not fabricate test results or claim that a test passed without executing it.

#### 9. General improvements

Also investigate and fix any related issues you discover in the search experience:

- Search results should update immediately and correctly.
- Display a clear no-results message.
- Do not display stale results from previous searches.
- Maintain existing UI design and styling.
- Preserve all existing functionality.
- Do not break company details, previous-name history, filters, pagination, or other features.
- Make sure search works consistently in Chrome, Edge, and Brave.

#### 10. Final verification

After implementing the changes:

1. Run the application.
2. Execute the automated test suite.
3. Test the listed queries manually.
4. Verify result accuracy against the actual dataset.
5. Test the application with all filters.
6. Check the browser console for errors.
7. Fix all issues discovered during testing.
8. Verify that the existing features still work.

#### IMPORTANT WORKING INSTRUCTIONS

- Do not rebuild the project from scratch.
- Do not replace the existing UI.
- Do not remove existing functionality.
- Do not introduce unnecessary dependencies.
- Do not hardcode company names to make individual tests pass.
- Do not use mock data when testing the actual dataset.
- Do not claim completion while tests are failing.
- Make actual code changes, not just suggestions.

**Definition of Done:** Fuzzy search must reliably find the correct company despite reasonable spelling mistakes, search across current and previous company names, correctly prioritize exact matches, work with all existing filters, avoid unrelated results, and pass the automated test suite.

Start by diagnosing the current implementation. Then fix it, run the tests, and report exactly which files were modified, what the root cause was, and which tests passed or failed.</WritingBlock>

#### One additional instruction

If your AI agent says "fuzzy search has been fixed" without showing test results, give it this:

> Do not give me a summary or claim success. Execute every test case against the actual company dataset, show the input query, expected company, actual returned company, and PASS/FAIL status. Fix every failing case and rerun the entire suite until all legitimate test cases pass. Do not hide failed tests.

**My recommendation:** Make the agent fix the root cause first. Since your dataset has around 600 companies, a properly configured Fuse.js implementation should be sufficient; you shouldn't need a complicated search infrastructure.

## User (2026-12-30 17:38 GMT+5:30)

also i want the code clean and manually written not like ai written + i have to explain it to interviewer code so like proper comments and neat code 
give prompt

## Assistant (2026-12-30 17:38 GMT+5:30)

Add this prompt to your previous prompt. Ideally, give your coding agent the entire prompt below so it treats **code quality, explainability, maintainability, and fuzzy search correctness as equally important requirements.**

<WritingBlock id="73192" variant="standard"># ADDITIONAL REQUIREMENT: CLEAN, HUMAN-WRITTEN, INTERVIEW-READY CODE

I want the entire fuzzy search implementation to look like it was carefully written and maintained by an experienced software developer.

I will have to explain this code to technical interviewers, so I must be able to understand every function, condition, variable, algorithm, and design decision.

Do not just make the functionality work. Make the implementation clean, readable, professional, and easy to explain.

#### 1. Code should look naturally written by a developer

- Write straightforward, readable code.
- Prefer simple solutions over unnecessarily complicated abstractions.
- Avoid overengineering.
- Avoid unnecessary helper functions and excessive layers of abstraction.
- Do not create a separate utility for every two or three lines of code.
- Use meaningful and descriptive variable and function names.
- Follow the existing project's coding conventions.
- Keep functions focused on one responsibility.
- Avoid deeply nested conditions.
- Avoid unnecessarily long functions.
- Remove redundant code and duplicated logic.
- Do not introduce unnecessary dependencies.

The code should look like a developer actually understands the problem and has implemented a solution, not like generated boilerplate.

#### 2. Proper comments and documentation

Add meaningful comments wherever they genuinely help explain the implementation.

Comments should explain:
- Why a particular approach is being used.
- How the fuzzy matching algorithm works.
- Why a particular search threshold was selected.
- How company names are normalized.
- How previous company names are handled.
- How search ranking works.
- Why exact CIN matches receive priority.
- How duplicate results are prevented.
- How filters interact with search.
- Any important performance optimizations.

Avoid comments that simply repeat the code.

Bad comment:
`// Increment i`

Good comment:
`// Normalize company names before matching so differences in capitalization and spacing do not affect search results.`

Use comments that sound natural and professional, not excessively formal or verbose.

#### 3. Make every function interview-explainable

Structure the implementation so I can easily explain the complete search flow:

1. User enters a search query.
2. Input is normalized.
3. The search index is accessed.
4. Relevant company fields are searched.
5. Exact and fuzzy matches are identified.
6. Results are assigned relevance scores.
7. Results are sorted by relevance.
8. Duplicate companies are removed.
9. Existing filters are applied correctly.
10. Final results are displayed.

Keep this flow easy to trace through the code.

Use a small number of clearly named functions with well-defined responsibilities.

#### 4. Avoid typical AI-generated code patterns

Do not:

- Add unnecessary generic frameworks.
- Create complicated class hierarchies for simple search functionality.
- Add excessive defensive checks everywhere without a real reason.
- Use meaningless names like `processData`, `handleLogic`, `executeSearch`, or `tempResult`.
- Add unnecessary interfaces, wrappers, factories, or configuration files.
- Write enormous functions containing the entire search implementation.
- Add comments to every single line.
- Add excessive console.log statements.
- Add unused variables or imports.
- Leave TODOs for functionality that should already be implemented.
- Create unnecessary files just to make the architecture appear sophisticated.
- Change unrelated parts of the project.

Do not deliberately introduce mistakes or make the code less efficient to make it appear human-written.

The objective is genuine engineering quality, not disguising AI usage.

#### 5. Maintain clean project structure

Before creating new files, understand the existing folder structure.

- Reuse existing utilities and components wherever appropriate.
- Put search-related logic in the appropriate existing location.
- Keep UI components separate from search-processing logic when the existing architecture supports it.
- Keep test cases organized.
- Avoid circular dependencies.
- Avoid duplicating search logic in multiple components.

Do not reorganize the entire project unnecessarily.

#### 6. Remove unnecessary code

Review the modified implementation and clean up:

- Dead code.
- Unused imports.
- Unused variables.
- Duplicate functions.
- Redundant conditions.
- Unnecessary dependencies.
- Temporary debugging code.
- Outdated comments.
- Unnecessary console statements.

Ensure existing functionality is preserved.

#### 7. Add useful technical documentation

Create or update a concise document explaining the fuzzy search implementation.

It should cover:

- Overall search architecture.
- Search algorithm/library used.
- Data fields being searched.
- Name normalization.
- Fuzzy matching and typo tolerance.
- Relevance ranking.
- Previous company name matching.
- CIN matching.
- Filter integration.
- Time and space complexity, where applicable.
- Important implementation decisions.

Include a few practical examples using the actual company dataset.

#### 8. Interview preparation requirement

After implementing the code, provide me with an explanation of the actual implementation.

Cover:

1. Why this search algorithm was chosen.
2. How fuzzy matching works internally.
3. How the application handles spelling mistakes.
4. How search thresholds affect accuracy.
5. How exact matches differ from fuzzy matches.
6. How previous company names are indexed.
7. How results are ranked.
8. How duplicate results are avoided.
9. How filters are integrated.
10. How performance is maintained.
11. What the time and space complexity is.
12. What limitations remain.

Also provide 15–20 technical interview questions based specifically on the code you implemented, with simple but technically correct answers.

I should be able to explain the implementation line by line if an interviewer opens the relevant source files.

#### 9. Final quality check

Before finishing:

- Read the modified files again as if reviewing another developer's pull request.
- Check whether every function has a clear purpose.
- Check whether the comments are useful.
- Check whether the naming is consistent.
- Check whether the implementation is unnecessarily complicated.
- Run linting and tests if available.
- Fix all introduced warnings and errors.
- Ensure the existing project still runs.

**Final objective:** Deliver working fuzzy search with clean, minimal, maintainable, properly commented code that I can confidently explain in an SDE interview. Do not sacrifice functionality, correctness, or performance for code aesthetics.</WritingBlock>

##### My advice for your interview

One thing I particularly recommend: don't let the agent create 10 different files for a relatively small fuzzy-search feature.

For your 600-company dataset, the implementation should ideally be understandable through:

- Search component: handles user input and displays results.
- Search utility: normalization, matching and ranking.
- Test file: verifies search behaviour.

The exact structure should follow your existing project.

**Most importantly:** After the agent finishes, ask it to walk you through every function in the actual modified code. You should be able to explain why each function exists, what it receives, what it returns, and why that approach was chosen.

## User (2026-12-30 17:38 GMT+5:30)

i have written the fuzzy logic prompt seperately just give me prompt to tell him to write code clean and manually written not like ai written + i have to explain it to interviewer code so like proper comments and neat code

## Assistant (2026-12-30 17:38 GMT+5:30)

<WritingBlock id="82531" variant="standard"># Code Quality Requirements – Clean, Human-Written & Interview-Ready

While implementing the changes, I want you to follow professional software engineering practices. My priority is not just working functionality but also code that is clean, readable, maintainable, and easy to explain in an SDE interview.

##### 1. Clean and natural coding style
- Write straightforward code that looks like it was carefully written by a developer.
- Prefer simple, readable solutions over unnecessarily complex implementations.
- Avoid overengineering, excessive abstractions, unnecessary helper functions, and redundant logic.
- Use meaningful variable, function, and component names.
- Keep functions short and focused on a single responsibility.
- Follow the existing project's coding conventions and architecture.
- Avoid deeply nested conditions and unnecessarily complicated logic.

##### 2. Proper comments
- Add meaningful comments wherever they improve understanding.
- Explain important logic, algorithms, conditions, and implementation decisions.
- Explain WHY something is being done rather than repeating WHAT the code does.
- Add documentation for important functions, their parameters, and return values where useful.
- Keep comments natural, concise, and professional.
- Do not add comments to every line or write unnecessarily lengthy explanations.

##### 3. Interview-friendly implementation
I will have to explain this code to technical interviewers, so write it in a way that I can understand and explain without difficulty.

- Keep the execution flow easy to follow.
- Make the responsibility of each function clear.
- Avoid clever one-liners when a simple readable implementation is better.
- Use appropriate data structures and explain important choices through comments.
- Make algorithmic decisions understandable.
- Keep business logic separate from UI logic wherever appropriate.

I should be able to open any modified file and explain what each important function does, why it exists, what inputs it accepts, and what it returns.

##### 4. Avoid unnecessary AI-generated patterns
- Do not generate boilerplate code unnecessarily.
- Do not create excessive files, classes, interfaces, or abstractions.
- Do not use generic or meaningless names.
- Do not repeat the same logic in multiple places.
- Do not add unnecessary dependencies.
- Do not add excessive defensive programming without a practical reason.
- Do not leave unused imports, variables, dead code, TODOs, or debugging statements.
- Do not make the implementation artificially complicated.

The objective is genuine, high-quality engineering, not merely making code look human-written.

##### 5. Preserve the existing project
- Understand the existing codebase before making changes.
- Reuse existing components and utilities wherever possible.
- Do not rewrite unrelated modules.
- Do not change the existing UI or design unnecessarily.
- Do not break existing functionality.
- Follow the current folder structure unless there is a genuine reason to improve it.

##### 6. Final code review
After implementation:
- Review every modified file.
- Remove redundant and unused code.
- Check naming consistency and formatting.
- Ensure comments are accurate.
- Run available linting and tests.
- Fix all errors and warnings introduced by your changes.
- Verify that the application still runs correctly.

**Final requirement:** Deliver code that is clean, minimal, professionally structured, properly commented, and maintainable. I should be able to confidently explain the implementation, its logic, and its technical decisions during an SDE interview. Prioritize readability and genuine understanding over cleverness or unnecessary complexity.</WritingBlock>

*Exported from ChatGPT with [GPT Master](https://gptmaster.app/go/cws?utm_source=export&utm_medium=markdown_footer&utm_campaign=chat_export) on 2026-12-30*
