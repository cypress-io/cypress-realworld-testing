# Lessons to Update

The practices are in the "Writing for people and agents" section of `AGENTS.md`. These lessons don't follow all of them yet. When you update one, delete its line.

Three lessons already do, so use them as examples:

- `testing-your-first-application/installing-cypress-and-writing-your-first-test`
- `cypress-fundamentals/waiting-and-retry-ability`
- `advanced-cypress-concepts/intercepting-network-requests`

## Courses

None of these say which Cypress version their code was run with. Apart from that:

### Testing Your First Application

- `app-install-and-overview`: opens with a video and a welcome instead of an answer.
- `how-to-test-forms-and-custom-cypress-commands`: opens with a video. Most code samples have no file name. Covers two topics, so its headings need to make clear which is which.
- `how-to-test-multiple-pages`: opens with a video. Most code samples have no file name.
- `how-to-test-user-journeys`: opens with a video. Code samples have no file name.

### Testing Foundations

- `testing-is-a-mindset`: no headings.
- `knowing-what-to-test`: opens with why the topic is hard instead of an answer.
- `manual-vs-automated-testing`: no introduction. "What is Continuous Integration?" is answered only by a video.
- `who-should-be-responsible-for-testing`: numbered headings don't say what each section answers.
- `the-testing-pyramid`: opens with an image instead of an answer.

### Cypress Fundamentals

- `how-to-write-a-test`: opens with why the topic is hard instead of an answer.
- `cypress-runs-in-the-browser`: no headings.
- `command-chaining`: no headings, and opens with a video.
- `understanding-the-asynchronous-nature-of-cypress`: opens with why the topic matters instead of an answer. "Return vs. Yield" and ".then()" could say what they answer.
- `how-to-debug-failing-tests`: opens with why the topic matters instead of an answer.
- `cypress-is-just-javascript`: no introduction.

### Advanced Cypress Testing Concepts

- `database-initialization-and-seeding`: opens with why the topic is hard instead of an answer.
- `running-cypress-in-ci`: starts at `###` instead of `##`. "What is Continuous Integration (CI)" is answered only by a video. Links to setup guides but has no example.
- `integration-and-api-tests`: opens with a description of Cypress instead of an answer.
- `building-the-right-cypress-commands`: code samples have no file name.
- `how-to-test-various-browsers-and-viewports`: no introduction. Some code samples have no file name.
- `important-cypress-methods-you-need-to-know`: headings are command names. Code samples have no file name.
- `using-data-to-build-dynamic-tests`: opens with another lesson instead of an answer. Code samples have no file name.

## Real World Examples

All of these need the same changes:

- Most open with "Before continuing, make sure you have read…" or "In this section, we will be discussing…" instead of saying what the test checks.
- Code samples don't say which file they're from.
- 72 images have no alt text, or only a file name.
- The code hasn't been run on a current version of Cypress as part of this work.

## Videos

These two videos have no `uploadDate` in `data/videos.json`, so they have no structured data. Add the dates from YouTube:

- `-dgsVek-5sE` (App install and overview)
- `ZyalhygcSRw` (How to test multiple pages)
