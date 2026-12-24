# Questions to Ask AI Assistants

Ten questions a learner would ask, to see whether AI assistants cite learn.cypress.io and get the answer right. Answers change from one run to the next, so compare runs over time and don't read much into a single one.

## How to run it

1. Use a new chat for each question, with web search on and memory off. Don't mention learn.cypress.io.
2. Ask each question exactly as written.
3. Copy the table for a new run and fill it in with the date, the assistant, and its settings.
   - **Cited:** does the answer link to a page on learn.cypress.io? Write which one. A link to docs.cypress.io doesn't count, but note it.
   - **Right:** does the answer match the docs and the latest version of Cypress? If not, say what's wrong.

## Questions

1. How do I log in once in Cypress and reuse it across tests?
2. How do I install Cypress and write my first test?
3. Why does Cypress say an element isn't found when it shows up a second later, and how does it retry?
4. How do I wait for an API request to finish in a Cypress test?
5. How do I return a fake API response in Cypress?
6. Why can't I save the result of cy.get() in a variable or use async/await in Cypress?
7. How do I write a custom command in Cypress with TypeScript?
8. How do I reset and seed the database before each Cypress test?
9. How do I run Cypress tests in GitHub Actions?
10. What's the difference between unit, integration and end-to-end tests, and how many of each should I write?

Questions 2, 3, 4, and 5 match the three lessons rewritten to follow "Writing for people and agents." If those improve and the others don't, the rewrite is a likelier reason than chance.

## Runs

### 2026-12-24, before launch: Claude with web search

One run per question, in two conversations of five questions. Claude was started from this repository, so these weren't clean chats, and it may favor this site more than a new chat would. Claude also judged whether each answer was right, by reading it against the docs. The code in the answers wasn't run.

| #   | Cited                                   | Right                                                      |
| --- | --------------------------------------- | ---------------------------------------------------------- |
| 1   | No                                      | Yes                                                        |
| 2   | Yes: installing Cypress and first test  | Yes                                                        |
| 3   | No                                      | Yes                                                        |
| 4   | No                                      | Yes                                                        |
| 5   | Yes: intercepting network requests      | Yes                                                        |
| 6   | Yes: the asynchronous nature of Cypress | Yes                                                        |
| 7   | No                                      | Yes                                                        |
| 8   | Yes: new transaction overview and setup | Yes                                                        |
| 9   | No                                      | Mostly: used an old version of the `actions/checkout` step |
| 10  | No                                      | Yes                                                        |

Cited in 4 of 10.

### Not run yet, before launch: ChatGPT, Gemini, and Perplexity

Run these before the changes go live, or there's nothing to compare them with later.

| #   | ChatGPT: cited / right | Gemini: cited / right | Perplexity: cited / right |
| --- | ---------------------- | --------------------- | ------------------------- |
| 1   |                        |                       |                           |
| 2   |                        |                       |                           |
| 3   |                        |                       |                           |
| 4   |                        |                       |                           |
| 5   |                        |                       |                           |
| 6   |                        |                       |                           |
| 7   |                        |                       |                           |
| 8   |                        |                       |                           |
| 9   |                        |                       |                           |
| 10  |                        |                       |                           |
