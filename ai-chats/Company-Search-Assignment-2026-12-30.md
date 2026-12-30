# Company Search Assignment

## User (2026-12-28 18:15 GMT+5:30)

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Thursday, 31 December at 11:59 pm India time**.

#### The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next

[**Download the company list (CSV)**](https://careers.filesure.in/public/data/companies.csv)



Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).



**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

#### What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

#### The video: show us your project, as you would in a live interview

Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.



We’d like to hear the story of your project:

- **What you built.** Open the page and use it, the way a customer would.
- **How the parts connect.** Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
- **The decisions you made.** What did you choose, and why? What did you decide against?
- **How you steered the AI.** What did you ask for, and where did you have to change its direction?
- **What the AI got wrong.** Show us a real example.
- **How you fixed it.** How did you notice, and what did you do?

**Talk to us, don’t read to us.** In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

**If you read from a script, we can’t take your project forward, because we can’t tell what you understand.**

#### The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

#### What we look at

- **Does it work?** We’ll search for misspelt names, old names and near-twins.
- **Is it well designed?** Would a first-time visitor understand it and enjoy it?
- **How do you prompt?** Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
- **Do you understand what you built?** Can you explain it simply explain

## Assistant (2026-12-28 18:15 GMT+5:30)

Ishan, this is a **practical frontend + AI engineering assignment**. FileSure wants you to build a small but professional version of its company-search feature.

The interesting part is that they are NOT just testing whether you can make a search bar. They want to see how you use AI to build a real product, identify mistakes made by AI, and fix them.

Let me explain everything in simple English.

### 1. What exactly do you have to build?

Imagine FileSure has a database containing 600 Indian companies.

A user visits your website and wants to find a company.

For example, the actual registered company name is:

`Reliance Industries Limited`

But the user might type:

- Reliance
- Relianc Industries
- Reliance Ind
- Reliance Industry
- RIL

Your search engine should still find the correct company.

This is called **Fuzzy Search**.

<box gap={2}>
  <title size="lg">What your application should look like</title>
  <AsyncImage query="modern professional corporate company directory search dashboard clean white navy blue UI search bar filter sidebar company results table SaaS" aspectRatio="16:9" width="100%"/>
  <caption>Visual direction: a clean professional company-information search dashboard.</caption>
</box>

Your application needs five main features.

##### Feature 1: Smart company search

Search using:
- Company name
- Previous company name
- Company Identification Number (CIN)
- Spelling mistakes
- Partial names

Example:

User searches: `Tata Consltancy`

Your application should return:

`Tata Consultancy Services Limited`

##### Feature 2: Show useful company information

Suppose two companies have almost identical names.

You should display enough information to distinguish them.

For example:

| Information | Company A | Company B |
|---|---|---|
| Name | ABC Technologies Ltd | ABC Technology Pvt Ltd |
| State | Rajasthan | Maharashtra |
| CIN | Unique CIN | Unique CIN |
| Status | Active | Strike Off |

This prevents users from selecting the wrong company.

##### Feature 3: Filters

Users should be able to filter companies by:

- State: Rajasthan, Delhi, Maharashtra, etc.
- Status: Active, Strike Off, etc.

Filters should work together with search.

For example, search `ABC` and select Rajasthan. Only matching Rajasthan companies should appear.

##### Feature 4: Good empty states

What happens when someone searches for something that doesn't exist?

Example: `xyzrandomcompany123`

Don't just display a blank screen.

Show something like:

<box border radius="lg" padding={3} gap={2}>
  <row align="center" gap={2}>
    <icon name="search-x" size="xl" color="secondary"/>
    **No companies found**
  </row>
  We couldn't find any companies matching "xyzrandomcompany123".

  Try:
  - Checking your spelling.
  - Searching with fewer words.
  - Using the CIN instead.
  - Removing filters.
</box>

They specifically mention testing empty, incorrect and very long inputs.

##### Feature 5: Responsive design

Your website must work properly on:

- Desktop
- Laptop
- Tablet
- Mobile

---

### 2. What technology should you use?

I recommend this stack:

<box border radius="lg" gap={3} padding={3}>
  <row align="center" gap={3}>
    <AsyncImage query="React JavaScript logo" aspectRatio="1:1" maxWidth="44px"/>
    <box flex="1" gap={0}>
      **React + Vite**

      <text color="secondary" size="xs">Frontend and application structure</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align="center" gap={3}>
    <AsyncImage query="Tailwind CSS logo" aspectRatio="1:1" maxWidth="44px"/>
    <box flex="1" gap={0}>
      **Tailwind CSS**

      <text color="secondary" size="xs">Professional UI and responsive styling</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align="center" gap={3}>
    <AsyncImage query="Fuse.js JavaScript fuzzy search logo" aspectRatio="1:1" maxWidth="44px"/>
    <box flex="1" gap={0}>
      **Fuse.js**

      <text color="secondary" size="xs">Fuzzy search and spelling-error tolerance</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align="center" gap={3}>
    <AsyncImage query="Vercel logo" aspectRatio="1:1" maxWidth="44px"/>
    <box flex="1" gap={0}>
      **Vercel**

      <text color="secondary" size="xs">Free deployment and hosting</text>
    </box>
  </row>
</box>

You don't need a backend for this assignment.

Why?

Because the dataset contains only 600 companies. You can load the CSV, convert it into JSON and perform searches directly in the browser.

This makes the application simpler and faster to build.

### 3. How will the application work internally?

Understand this flow because they may ask you to explain it in your interview.

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **1. CSV Dataset**

    <text color="secondary" size="xs">600 company records</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **2. Data Processing**

    <text color="secondary" size="xs">Parse CSV, clean and normalize fields</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **3. Search Engine (Fuse.js)**

    <text color="secondary" size="xs">Fuzzy matching across names, old names and CIN</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **4. Filters**

    <text color="secondary" size="xs">State + company status</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(34,197,94,0.12)" radius="md" padding={3} width="100%" align="center">
    **5. Search Results**

    <text color="secondary" size="xs">Relevant company records displayed to users</text>
  </box>
</box>

### 4. How will they evaluate you?

This is extremely important.

<box border radius="lg" padding={3} gap={3}>
  <title size="lg">Evaluation breakdown</title>
  {#each [{n:"AI steering",v:35,c:"#2563eb"},{n:"System architecture",v:20,c:"#0d9488"},{n:"Functionality",v:20,c:"#8b5cf6"},{n:"Presentation",v:15,c:"#d97706"},{n:"Design",v:10,c:"#64748b"}] as item}
    <box gap={1}>
      <row justify="between">
        **{item.n}**
        <title size="lg" tabularNums>{item.v}/100</title>
      </row>
      <box background="surface-tertiary" height="9px" radius="full" clip>
        <box background={item.c} height="9px" radius="full" width={`${item.v}%`}/>
      </box>
    </box>
  {/each}
</box>

Notice something?

**AI steering has the highest weight: 35 marks.**

They want to know:

1. What instructions did you give ChatGPT or Claude?
2. Did you provide proper project context?
3. Did you check the code generated by AI?
4. Did you identify bugs?
5. Did you correct AI when it made mistakes?

Simply generating an entire website using one prompt is not enough.

They want to see how you collaborate with AI.

### 5. What exactly must you submit?

There are FOUR mandatory deliverables.

| Deliverable | What you need |
|---|---|
| 1. Live website | Public URL deployed on Vercel/Netlify |
| 2. GitHub repository | Public repository containing all code |
| 3. AI conversations | Complete, unedited conversations saved as Markdown in `ai-chats/` |
| 4. Video | 5-minute demonstration, maximum 10 minutes |

**Important:** Without AI conversations and the video, they won't review your project.

Your repository should look something like this:

```text
filesure-company-search/
│
├── public/
│   └── companies.csv
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── utils/
│   └── App.jsx
│
├── ai-chats/
│   ├── chatgpt-conversation-1.md
│   └── chatgpt-conversation-2.md
│
├── README.md
├── package.json
└── index.html
```

Make sure you export your actual AI chats using their requested chat-export method. Don't ask AI to recreate the conversation.

### 6. What should you demonstrate in your video?

They don't want a memorized presentation.

They want you to behave as if you're explaining your own project in a real interview.

Demonstrate these things:

1. Search for a correctly spelled company.
2. Search with a spelling mistake.
3. Search using an old company name.
4. Search using CIN.
5. Apply state and status filters.
6. Show what happens when no company matches.
7. Open the website on mobile.
8. Explain how your search engine works.
9. Show one mistake AI made and how you fixed it.

You should also be able to explain why you chose Fuse.js instead of a basic JavaScript `includes()` search.

---

### 7. My recommended execution plan

You have until **31 December 2026, 11:59 PM IST**.

I would divide the work into three days.

<box border radius="lg" padding={3} gap={3}>
  <list connector="solid" marker="number" gap={3}>
    <list-item>
      **28 December – Understand and build**

      - Download and inspect CSV.
      - Understand every column.
      - Set up React + Vite.
      - Implement fuzzy search.
      - Implement state and status filters.
    </list-item>
    <list-item>
      **29 December – Design and test**

      - Build a professional interface.
      - Add company result cards/table.
      - Handle spelling mistakes and old names.
      - Handle empty and long inputs.
      - Test mobile responsiveness.
    </list-item>
    <list-item>
      **30 December – Deployment and submission preparation**

      - Push code to GitHub.
      - Deploy using Vercel.
      - Export actual AI conversations.
      - Record your project demonstration.
      - Test the live URL.
    </list-item>
    <list-item>
      **31 December – Final verification**

      - Check all submission links.
      - Verify the AI-chat Markdown files.
      - Submit everything before 11:59 PM.
    </list-item>
  </list>
</box>

### 8. What I think will make your project stand out

Don't build an ordinary college-project-looking website.

Build something that looks like a real financial/legal research product.

I would prioritize:

- Clean white background with navy/blue accents.
- Professional typography.
- Search bar as the main focus.
- Highlight matching characters in results.
- Show why a result matched (registered name, previous name or CIN).
- Display a confidence/relevance indicator carefully, without presenting it as an official company-data confidence score.
- Show duplicate-looking companies clearly.
- Add sorting and pagination if useful.
- Make search fast and filters intuitive.

Most importantly, inspect the actual CSV before deciding the search architecture. Don't assume its column names or data format.

---

#### Let's start with the actual assignment.

I suggest we build this together step by step, using AI as your coding partner, while keeping track of the decisions and mistakes for your interview.

**First, download and upload the `companies.csv` file here.**

I want to inspect the actual 600 records, understand its columns, identify tricky company-name examples and design the search logic around the real dataset rather than guessing.

That first step will help us avoid building the wrong thing.

## User (2026-12-28 19:12 GMT+5:30)

_[attachment: image(1).png]_

this is the file they give , i didnt understand what do we have to show in results

## Assistant (2026-12-28 19:12 GMT+5:30)

Okay Ishan, now I understand your confusion. You're asking: **When someone searches for a company, what information should our website actually display?**

Let's understand your CSV first.

Your file contains information about companies. Each row represents **one company**, and each column represents one piece of information about that company.

#### 1. Understand the 7 columns

Looking at your screenshot, these are the seven columns:

| Column | Meaning | Example |
|---|---|---|
| `company_number` | Unique company identification number (CIN) | U63241UP2023PTC100000 |
| `name` | Current registered company name | Chandika Textiles Private Limited |
| `old_name` | Previous registered name | Everline Foods Pvt Ltd |
| `state` | State where company is registered | Rajasthan |
| `incorporated` | Date company was established/registered | 22-07-2023 |
| `status` | Current company status | Active |
| `paid_up_capital_inr` | Company's paid-up share capital in rupees | ₹1,42,00,000 |

For example, look at this company from your screenshot:

- Company: Quillon Agro India Private Limited
- Previous name: Everline Foods Pvt Ltd
- State: West Bengal
- Incorporated: 04-10-1991
- Status: Active
- Paid-up capital: ₹47,400,000

This is the information your website has to display.

#### 2. What should the search results look like?

Imagine a user searches for `Everline Foods`.

Your application should find Quillon Agro India Private Limited because Everline Foods Pvt Ltd is its previous name.

Here's how I'd display that result:

<box border radius="xl" padding={3} gap={3}>
  <row align="center" justify="between">
    <badge color="success">Active</badge>
    <text color="secondary" size="xs">Previous name match</text>
  </row>
  <title size="xl">Quillon Agro India Private Limited</title>
  <text color="secondary" size="xs">CIN: U91543WB1991PTC100411</text>
  <divider color="subtle"/>
  <grid columns={2} gap={3}>
    <grid-item>
      <text color="secondary" size="xs">Previous name</text>
      **Everline Foods Pvt Ltd**
    </grid-item>
    <grid-item>
      <text color="secondary" size="xs">Registered state</text>
      **West Bengal**
    </grid-item>
    <grid-item>
      <text color="secondary" size="xs">Incorporation date</text>
      **04 October 1991**
    </grid-item>
    <grid-item>
      <text color="secondary" size="xs">Paid-up capital</text>
      **₹4.74 Crore**
    </grid-item>
  </grid>
  <divider color="subtle"/>
  <row justify="end">
    <badge color="info">Matched old name</badge>
  </row>
</box>

This is a sample representation using the data visible in your screenshot.

Notice something important: The user searched for an old name, but we display the company's CURRENT registered name prominently.

That's exactly what a CA or lawyer would want.

#### 3. What if multiple companies have similar names?

Suppose someone searches `Bluepeak`.

Your dataset has multiple companies:

- Bluepeak Infra India Limited
- Bluepeak Trading Private Limited
- Bluepeak Chemicals Private Limited
- Bluepeak Software India Private Limited

Your website should display all matching companies.

<box border radius="lg" padding={3} gap={3}>
  <row justify="between" align="center">
    **Search results**
    <badge>4 companies</badge>
  </row>
  {#each [{n:"Bluepeak Infra India Limited",s:"Rajasthan",st:"Active",cin:"U26441RJ1988PLC100137"},{n:"Bluepeak Trading Private Limited",s:"West Bengal",st:"Amalgamated",cin:"U15116WB1993PTC101096"},{n:"Bluepeak Chemicals Private Limited",s:"Maharashtra",st:"Active",cin:"U61825MH1991PTC101233"},{n:"Bluepeak Software India Private Limited",s:"Kerala",st:"Active",cin:"U33447KL1989PTC101507"}] as c}
    <box gap={1}>
      **{c.n}**
      <text color="secondary" size="xs">{c.cin}</text>
      <row align="center" justify="between">
        <text color="secondary" size="xs">{c.s}</text>
        <badge color={c.st==="Active"?"success":"secondary"}>{c.st}</badge>
      </row>
    </box>
    <divider color="subtle"/>
  {/each}
</box>

Now the user can easily distinguish the four companies.

#### 4. What should happen when someone applies filters?

Imagine a user:

1. Searches `Bluepeak`.
2. Selects Maharashtra.
3. Selects Active.

The website should show only:

**Bluepeak Chemicals Private Limited**

This is because it matches all three conditions.

#### 5. My recommendation: What information should every result show?

I'd use this structure:

| Information | Display priority |
|---|---|
| Current company name | Very high |
| CIN / Company number | Very high |
| Company status | Very high |
| State | High |
| Previous name | High, when available |
| Incorporation date | Medium |
| Paid-up capital | Medium |

You can also add a **View Details** button that expands the result to show all seven fields.

One important point: Don't invent director names, revenue, profit or other financial information. Your provided dataset doesn't contain those fields.

---

#### 6. One more important thing: What makes your project special?

A normal search:

```javascript
companies.filter(company =>
  company.name.includes(searchTerm)
);
```

Only finds exact continuous text matches.

Your assignment requires something better.

For example:

| User searches | Should find |
|---|---|
| Everline Foods | Quillon Agro India Private Limited |
| Bluepeak Chem | Bluepeak Chemicals Private Limited |
| Chandika Textiles | Chandika Textiles Private Limited |
| Bluepeakk | Bluepeak companies |
| Company number | Exact company record |

This is where fuzzy search and searching across multiple fields become important.

**The main idea:** Your website is not displaying a CSV file. It is converting that CSV into a professional company-search product where users can find the correct company and immediately understand its identity.

Next, we should inspect the full CSV and identify all possible tricky cases before writing the search logic.

## User (2026-12-28 19:15 GMT+5:30)

first create a proper github repo

## Assistant (2026-12-28 19:16 GMT+5:30)

Let's create a professional public GitHub repository.

<box border radius="lg" padding={3} gap={2}>
  <row align="center" gap={2}>
    <icon name="github" size="2xl"/>
    **Repository details**
  </row>
  **Repository name:** `filesure-company-search`

  **Owner:** `ishanmittal60`

  **Description:**
  `Intelligent company search engine with fuzzy matching, historical name search, and state/status filtering.`

  **Visibility:** Public

  **Tech stack:** React, Vite, Tailwind CSS, Fuse.js

  **README:** Yes
</box>

<badge color="warning">Action required</badge> **Connect GitHub first.**

A GitHub sign-in card has appeared above. 

1. Click Continue.
2. Sign in to your GitHub account.
3. Choose **Yes, save it** when prompted.

Once connected, I'll create the repository and prepare its initial project structure.

## User (2026-12-28 19:20 GMT+5:30)

you are an seasonal prompt engineer and want to give a prompt to antigravity ide copilot to create this project give the best prompts to give it

## Assistant (2026-12-28 19:20 GMT+5:30)

I would approach this differently from someone who simply asks Antigravity: "Build me a company search website."

You need to make Antigravity work like a **senior full-stack engineer, UI/UX designer, and QA engineer**. You should give it proper context, divide the project into phases, review its decisions, and challenge its mistakes.

Since FileSure gives **35/100 marks for AI steering**, your prompts and how you iterate with them matter enormously.

Below is the prompt sequence I'd use.

### 1. First, understand the product before coding

<badge color="success">Prompt 1 — Project understanding</badge>

Give this to Antigravity before asking it to write any code.

<WritingBlock id="73101" variant="standard">Act as a senior product engineer and software architect.

I am building a company search application for a real-world company called FileSure (filesure.in).

PROJECT OBJECTIVE:

Build a professional company discovery and search platform using a CSV containing approximately 600 fictional Indian company records.

The target users are:
- Chartered Accountants (CAs)
- Lawyers
- Business owners
- Financial researchers

These users need to find the correct registered company even when they don't remember its exact legal name.

DATASET:

The CSV contains these columns:

1. company_number — Unique company identification number
2. name — Current registered company name
3. old_name — Previous registered company name, sometimes empty
4. state — Registered state
5. incorporated — Incorporation date
6. status — Company status
7. paid_up_capital_inr — Paid-up capital in INR

CORE REQUIREMENTS:

1. Search by current company name.
2. Search by previous company name.
3. Search by company number/CIN.
4. Handle spelling mistakes and partial queries.
5. Distinguish companies with similar names.
6. Filter by state.
7. Filter by company status.
8. Handle empty searches, incorrect searches and extremely long inputs.
9. Display helpful suggestions when no results are found.
10. Work smoothly on desktop, tablet and mobile.

IMPORTANT INSTRUCTIONS:

Before writing code:
- Inspect the existing project directory.
- Locate and inspect the actual CSV file.
- Identify its real column names, data types, missing values and unusual records.
- Check whether company numbers are unique.
- Identify duplicate and near-duplicate company names.
- Identify records with previous names.
- Identify all available states and statuses.
- Do not invent or assume dataset values.

First provide:
1. Your understanding of the requirements.
2. Recommended technology stack.
3. Proposed application architecture.
4. Search algorithm strategy.
5. UI/UX design direction.
6. Potential edge cases and risks.
7. Implementation plan divided into small phases.

Do not start implementation until you have presented this analysis.</WritingBlock>

**Why this prompt matters:** You are forcing AI to understand the actual data before generating code. This is a good engineering practice.

### 2. Design a premium FileSure interface

<badge color="success">Prompt 2 — UI/UX design</badge>

After reviewing its architecture, give this prompt.

<WritingBlock id="73102" variant="standard">Act as a senior product designer who has designed enterprise SaaS products, financial research platforms and legal technology applications.

Design the UI/UX for my FileSure Company Search application.

DESIGN DIRECTION:

I want the website to look like a production-ready financial intelligence platform, not a college project or a generic AI-generated dashboard.

Design inspiration:
- Bloomberg-style information hierarchy (not its dark terminal appearance).
- Linear's clean spacing and typography.
- Stripe's polished interface.
- Modern enterprise SaaS products.

VISUAL STYLE:

- Premium, minimal, professional.
- White or very light neutral background.
- Deep navy for important text.
- Restrained blue accent colour.
- Subtle borders and shadows.
- Excellent typography and spacing.
- No excessive gradients.
- No unnecessary animations.
- No oversized decorative illustrations.

PAGE STRUCTURE:

1. HEADER
   - FileSure branding.
   - Company Search navigation.
   - About section.
   - Responsive mobile navigation.

2. HERO SECTION
   - Heading: Find the right company. Even when you don't know its exact name.
   - Short description explaining the search functionality.
   - Prominent search bar.
   - Search icon and clear button.
   - Helpful example queries.

3. FILTER SECTION
   - State dropdown.
   - Company status dropdown.
   - Clear filters action.
   - Display active filter chips.
   - Filters must work together with search.

4. RESULTS SECTION
   Each company result must show:
   - Current registered company name.
   - CIN/company number.
   - Company status badge.
   - Registered state.
   - Previous name when available.
   - Incorporation date.
   - Paid-up capital in properly formatted INR.

5. EMPTY STATES
   Design thoughtful states for:
   - Initial page load.
   - No search query.
   - No matching companies.
   - No results after filters.
   - Invalid input.
   - Very long input.

6. MOBILE DESIGN
   - Responsive layout.
   - Easy-to-use search bar.
   - Filters accessible on mobile.
   - Company results displayed as readable cards.

DESIGN REQUIREMENTS:

- Use consistent spacing and typography scales.
- Ensure accessibility and sufficient contrast.
- Avoid visual clutter.
- Highlight matching text in search results.
- Clearly indicate whether a result matched the current name, previous name or company number.
- Make the interface understandable without instructions.

Before implementation, describe the proposed layout and component hierarchy.

Then implement the design in the existing project using reusable React components.

Do not sacrifice search functionality for visual appearance.</WritingBlock>

### 3. Build the actual search engine

<badge color="success">Prompt 3 — Core engineering</badge>

This is arguably the most important technical prompt.

<WritingBlock id="73103" variant="standard">Act as a senior JavaScript engineer specializing in search systems and data processing.

Now implement the core company search engine.

TECHNOLOGY:

- React
- Vite
- JavaScript
- Tailwind CSS
- Fuse.js for fuzzy searching

Use the actual CSV supplied in the project.

SEARCH REQUIREMENTS:

A. CURRENT NAME SEARCH

Search across the company's current registered name.

Examples:
- Bluepeak
- Bluepeak Chemicals
- Chandika Textiles

B. PREVIOUS NAME SEARCH

Search across old_name.

If someone searches for an old registered name, return the company with its current registered name prominently displayed.

Clearly label the match as "Previous name match".

C. COMPANY NUMBER SEARCH

Support exact and partial CIN/company-number searches.

Exact company-number matches must rank above partial matches.

D. FUZZY SEARCH

Handle:
- Typographical errors.
- Missing characters.
- Extra characters.
- Partial words.
- Different capitalization.
- Extra spaces.
- Common punctuation differences.

Example:
"Bluepeakk" should still find relevant Bluepeak companies.

E. SEARCH RANKING

Use sensible field weighting:
- Exact company number: highest priority.
- Exact current name: very high priority.
- Exact previous name: very high priority.
- Partial current name: high priority.
- Fuzzy current name: high priority.
- Previous-name fuzzy matches: slightly lower priority.

Avoid returning unrelated companies just because fuzzy matching is enabled.

F. NORMALIZATION

Implement reusable normalization logic:
- Convert text to lowercase.
- Trim leading/trailing spaces.
- Normalize repeated whitespace.
- Handle punctuation consistently.
- Preserve the original company name for display.

G. FILTERING

Implement state and status filters.

Search and filters must work together correctly.

H. EDGE CASES

Test:
- Empty input.
- Whitespace-only input.
- One-character queries.
- Very long queries.
- Special characters.
- Unknown company names.
- Empty old_name.
- Missing fields.
- Duplicate company names.
- Exact CIN.
- Partial CIN.
- Typographical mistakes.

IMPORTANT:

Do not blindly accept Fuse.js default settings.

Explain:
1. Why you selected your threshold.
2. Which fields receive higher weights.
3. How result ranking works.
4. How false-positive results are controlled.
5. How filters are applied.

Implement the search logic in a separate reusable utility module rather than putting everything inside App.jsx.

Add appropriate tests using actual records from the supplied dataset.

Do not fabricate successful search results.</WritingBlock>

### 4. Make search results intelligent and useful

<badge color="success">Prompt 4 — Results experience</badge>

<WritingBlock id="73104" variant="standard">Improve the company search results experience.

Act as a product engineer building a financial and legal research application.

Each search result must communicate the identity of a company clearly.

RESULT INFORMATION:

- Current registered name.
- Company number/CIN.
- Previous name, if available.
- State.
- Company status.
- Incorporation date.
- Paid-up capital.

MATCH EXPLANATION:

For each result, show why it appeared:
- Exact company name match.
- Partial company name match.
- Fuzzy company name match.
- Previous name match.
- Exact company number match.
- Partial company number match.

VISUAL DETAILS:

- Highlight matching characters where practical.
- Make current registered name visually prominent.
- Display CIN in a readable secondary style.
- Use restrained status badges.
- Format INR values using Indian number formatting.
- Format dates consistently.
- Avoid showing missing values as undefined, null or NaN.

INTERACTION:

- Add a clear search action.
- Add a clear-all-filters action.
- Show active filters.
- Make result cards accessible.
- Provide a useful empty state.
- Add pagination or another suitable strategy if necessary.

Do not invent company details or display fabricated financial information.

Keep the design clean and consistent with the existing FileSure visual system.</WritingBlock>

### 5. Perform serious testing (very important)

<badge color="success">Prompt 5 — QA and bug hunting</badge>

This is where you can demonstrate that you don't blindly trust AI.

<WritingBlock id="73105" variant="standard">Act as a senior QA engineer responsible for reviewing a production-ready company search application.

I do not want you to immediately change the code.

First, inspect the entire existing implementation and identify potential bugs.

TEST CATEGORIES:

1. FUNCTIONAL TESTING
   - Search by exact name.
   - Search by partial name.
   - Search by previous name.
   - Search by CIN.
   - Search with spelling mistakes.
   - Search with different capitalization.
   - Apply state filters.
   - Apply status filters.
   - Combine multiple filters.
   - Clear filters.

2. SEARCH QUALITY TESTING
   - Test similar company names.
   - Test companies with identical prefixes.
   - Test misspellings.
   - Test short queries.
   - Test long queries.
   - Test unrelated queries.
   - Check whether irrelevant companies appear too highly ranked.

3. DATA TESTING
   - Missing old names.
   - Missing fields.
   - Duplicate CIN values.
   - Duplicate company names.
   - Invalid dates.
   - Invalid capital values.
   - CSV parsing errors.

4. UI TESTING
   - Desktop.
   - Tablet.
   - Mobile.
   - Small screens.
   - Empty state.
   - Large result sets.
   - Long company names.

5. PERFORMANCE TESTING
   - Initial loading time.
   - Search responsiveness.
   - Rendering performance.
   - Unnecessary component re-renders.

OUTPUT:

Create a test report containing:
- Test case.
- Expected result.
- Actual result.
- Pass/fail.
- Bug severity.
- Recommended fix.

IMPORTANT:

Do not claim a test passed unless you actually executed it.

Do not invent test data when real dataset records are available.

After reporting the issues, fix the confirmed bugs and rerun the failed tests.

Do not unnecessarily rewrite working components.</WritingBlock>

### 6. Ask AI to review its own work critically

<badge color="success">Prompt 6 — Independent code review</badge>

<WritingBlock id="73106" variant="standard">Act as an independent senior engineer reviewing this application before production deployment.

You did not build this application.

Your job is to find weaknesses in the current implementation.

Review:

1. Architecture and separation of concerns.
2. Search accuracy and ranking.
3. Handling of historical company names.
4. CIN matching.
5. Filter correctness.
6. CSV parsing and data integrity.
7. Error handling.
8. Performance.
9. Accessibility.
10. Mobile responsiveness.
11. Security and dependency risks.
12. Code readability and maintainability.

Pay special attention to cases where two companies have very similar names.

Identify:
- Three most serious technical weaknesses.
- Three most serious UX weaknesses.
- Any misleading search results.
- Any assumptions that could cause incorrect results.

Do not praise the project unnecessarily.

Be critical and provide evidence from the actual code.

For every issue, explain:
- What is wrong.
- Why it matters.
- How to reproduce it.
- How you would fix it.

Do not modify anything until you have presented your findings.

After I approve the fixes, implement them one by one.</WritingBlock>

### 7. Prepare for deployment

<badge color="success">Prompt 7 — Production readiness</badge>

<WritingBlock id="73107" variant="standard">Prepare the FileSure company search application for public deployment.

Target platform: Vercel.

Before deployment:

1. Verify the production build.
2. Check all imports and dependencies.
3. Remove unused code.
4. Check console errors.
5. Verify CSV loading in the production environment.
6. Ensure asset paths work correctly.
7. Verify responsive layouts.
8. Ensure the application works without a login.
9. Verify that all 600 records are loaded correctly.
10. Check that no private credentials or API keys are exposed.

GITHUB:

Prepare a clean public repository structure.

Include:
- Source code.
- package.json.
- README.md.
- .gitignore.
- Actual dataset, subject to the assignment's distribution requirements.
- Test instructions.
- Architecture documentation.

README must explain:
- Project overview.
- Features.
- Technology stack.
- Architecture.
- Search algorithm.
- Local installation.
- How to run.
- How to build.
- Deployment instructions.
- Known limitations.

Do not claim deployment is successful until the live URL has been tested.

Do not commit node_modules, build artifacts or environment secrets.

First report deployment readiness, then address any problems.</WritingBlock>

---

### 8. The most important prompts: When AI makes mistakes

This is what will separate you from people who just generate an application.

Don't simply say "fix the bug."

Use prompts like these when you notice something wrong.

<box border radius="lg" padding={3} gap={3}>
  **Scenario A: Search returns irrelevant companies**

  <WritingBlock id="73108" variant="standard">I tested the search engine and noticed that searching for "[QUERY]" returns irrelevant companies.

Do not immediately change the Fuse.js threshold.

First trace the complete search pipeline.

Explain:
1. How the query is normalized.
2. Which fields are searched.
3. How each result receives its score.
4. Why irrelevant companies are appearing.
5. Whether the issue is caused by fuzzy matching, field weighting or filtering.

Then propose the smallest reliable correction and test it against both the failing example and previously working searches.</WritingBlock>
  <divider color="subtle"/>
  **Scenario B: AI-generated UI looks generic**

  <WritingBlock id="73109" variant="standard">The current UI looks like a generic AI-generated dashboard.

I want a more polished enterprise financial research product.

Review the current interface and identify exactly which design decisions make it look generic.

Focus on:
- Typography hierarchy.
- Spacing consistency.
- Search bar prominence.
- Result density.
- Colour usage.
- Border and shadow treatment.
- Alignment.
- Mobile experience.

Do not redesign everything blindly. Identify the weakest areas and improve them while maintaining consistency.</WritingBlock>
  <divider color="subtle"/>
  **Scenario C: AI suggests an unnecessary architecture**

  <WritingBlock id="73110" variant="standard">I disagree with the proposed architecture.

The dataset contains approximately 600 records, and the application is primarily a client-side search experience.

Evaluate whether the proposed backend, database and API layers are actually necessary.

Compare the complexity, performance, maintenance and deployment implications.

Recommend the simplest architecture that satisfies all assignment requirements without sacrificing search quality.

Do not add infrastructure just to make the project appear more sophisticated.</WritingBlock>
</box>

### 9. How I would actually use these prompts

Don't paste all seven prompts at once. Work sequentially.

<box border radius="lg" padding={3} gap={3}>
  <title size="lg">Your Antigravity workflow</title>
  <list connector="solid" marker="number" gap={3}>
    <list-item>
      **Understand**

      Prompt 1. Review the dataset and architecture.
    </list-item>
    <list-item>
      **Design**

      Prompt 2. Build the visual interface.
    </list-item>
    <list-item>
      **Develop**

      Prompt 3 and 4. Implement search and results.
    </list-item>
    <list-item>
      **Test**

      Prompt 5. Find bugs and verify actual behaviour.
    </list-item>
    <list-item>
      **Review**

      Prompt 6. Challenge AI's implementation.
    </list-item>
    <list-item>
      **Deploy**

      Prompt 7. Prepare GitHub and Vercel.
    </list-item>
  </list>
</box>

### 10. One thing I strongly recommend for your interview

Maintain a small AI engineering log while working.

| What to record | Example |
|---|---|
| Initial AI suggestion | Use default Fuse.js threshold |
| Problem discovered | Irrelevant companies appeared |
| Your observation | Search was too permissive |
| Your correction | Tune threshold and field weights |
| Verification | Retest typo and exact-name queries |

This will give you genuine examples when FileSure asks:

- What did AI get wrong?
- How did you notice?
- How did you correct it?
- Why did you choose this architecture?

**My advice:** Your goal is not to prove that Antigravity can build a website. Your goal is to prove that you can direct AI to build a reliable product, understand its architecture, and independently verify its output.

Start with Prompt 1. Don't let Antigravity write code until you have reviewed its understanding of the actual CSV and proposed architecture.

## User (2026-12-28 19:49 GMT+5:30)

dont we need backend for this projet?

## Assistant (2026-12-28 19:49 GMT+5:30)

No, **you don't necessarily need a backend for this project.** In fact, I would initially recommend building it without one.

Let me explain why, and when a backend would become useful.

#### 1. How it works without a backend

Your dataset contains approximately 600 companies.

You can keep the CSV inside your React project's `public` folder.

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="rgba(59,130,246,0.10)" padding={3} radius="md" width="100%" align="center">
    **companies.csv**

    <text color="secondary" size="xs">600 company records</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" padding={3} radius="md" width="100%" align="center">
    **React application**

    <text color="secondary" size="xs">Fetch CSV and parse records</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" padding={3} radius="md" width="100%" align="center">
    **Fuse.js search engine**

    <text color="secondary" size="xs">Fuzzy search across names, old names and CIN</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(34,197,94,0.10)" padding={3} radius="md" width="100%" align="center">
    **Search results**

    <text color="secondary" size="xs">Display matching companies and filters</text>
  </box>
</box>

Everything happens inside the user's browser.

For 600 records, this is a perfectly reasonable architecture.

#### 2. What if we use a backend?

A backend architecture would look like this:

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **React frontend**
  </box>
  <icon name="arrow-down-up" color="secondary" size="lg"/>
  <box background="rgba(139,92,246,0.10)" radius="md" padding={3} width="100%" align="center">
    **Node.js + Express API**
  </box>
  <icon name="arrow-down-up" color="secondary" size="lg"/>
  <box background="rgba(20,184,166,0.10)" radius="md" padding={3} width="100%" align="center">
    **Database (PostgreSQL)**

    <text color="secondary" size="xs">600 company records</text>
  </box>
</box>

Here, when a user searches for `Bluepeakk`:

1. React sends the search query to the backend.
2. Backend receives the query.
3. Backend searches the database.
4. Backend returns matching companies.
5. React displays the results.

This is useful for larger datasets and more complex applications.

#### 3. Which architecture should we choose?

| Factor | Without backend | With backend |
|---|---|---|
| 600 records | Excellent | Works |
| Fuzzy search | Yes | Yes |
| Filters | Yes | Yes |
| Deployment | Easier | More complex |
| Database required | No | Usually |
| Server maintenance | No | Yes |
| Large datasets | Less suitable | Better |
| Authentication | Not built in | Can implement |
| Multiple data sources | More difficult | Easier |

#### 4. My recommendation for FileSure

<badge color="success">Recommended</badge> **React + Vite + Fuse.js + CSV**

Why?

1. The assignment explicitly provides a CSV dataset.
2. There are only 600 records.
3. No authentication is required.
4. No database updates are required.
5. No server-side processing is specified.
6. You can spend more time improving search accuracy and UI quality.

Remember, they award 20 marks for architecture. A simpler architecture that solves the problem correctly is better than adding unnecessary technologies.

#### 5. But here's an important distinction

FileSure itself is a real company-information platform. Its production application might need:

- Backend APIs.
- PostgreSQL or another database.
- MCA document storage.
- Authentication and authorization.
- Advanced search infrastructure.
- Financial data processing.

But **your assignment is to build a company search over a supplied dataset of 600 fictional companies**, not recreate FileSure's entire infrastructure.

You should not overengineer it.

---

#### One instruction I'd add to your Antigravity prompt

<WritingBlock id="84216" variant="standard">Architecture decision:

Use a client-side architecture initially.

Technology:
- React + Vite
- JavaScript
- Fuse.js
- PapaParse for CSV parsing
- Tailwind CSS

Load the provided CSV once when the application initializes, validate and normalize the records, and build a reusable fuzzy-search index.

Do not introduce Node.js, Express, PostgreSQL, authentication or unnecessary backend infrastructure.

However, keep the search logic, data processing and UI components modular so that the search engine can later be moved to a backend API if the dataset grows.

Explain the trade-offs of this architecture in the README.

The priority is correctness, search quality, maintainability and user experience, not the number of technologies used.</WritingBlock>

**One final thought:** If this were a real production search system handling millions of company records, I'd recommend a backend. For this 600-record assignment, client-side search is the more sensible engineering decision.

## User (2026-12-28 20:03 GMT+5:30)

our project is not running analyze the error properly and fix it&#x20;

7:53 pm

`Thought for 8s`

I’m tracing both the startup path and the app mount rather than treating the blank page as a styling issue. The earlier dev command may have passed an unintended positional directory to Vite, and I also corrected the React mount import; I’ll now verify the exact start command and browser render from a clean server.

`List Shell Sessions`

`Start the app using its documented default Vite commandnpm run dev`

`Read Terminal`

`Assessing port usage - 2s`

`"Opening canvas" failed`

`"Opening canvas" failed`

`Evaluating tool call issues - 2s`

`Checking tool usage - 3s`

$index = Invoke-WebRequest -Uri '[http://localhost:5174/](http://localhost:5174/)' -UseBasicParsing -TimeoutSec 5; Write-Output $index.Content; $entry = Invoke-WebRequest -Uri '[http://localhost:5174/src/main.tsx](http://localhost:5174/src/main.tsx)' -UseBasicParsing -TimeoutSec 5; Write-Output '--- ENTRY ---'; Write-Output $entry.Content.Substring(0, [Math]\::Min(1200, $entry.Content.Length))

-

\<!doctype html>\
\<html lang="en">\
&#x20; \<head>\
&#x20;   \<script type="module">import { injectIntoGlobalHook } from "/@react-refresh";\
injectIntoGlobalHook(window);\
window.$RefreshReg$ = () => {};\
window.$RefreshSig$ = () => (type) => type;\</script>\
\
&#x20;   \<script type="module" src="/@vite/client">\</script>\
\
&#x20;   \<meta charset="UTF-8" />\
&#x20;   \<meta name="viewport" content="width=device-width, initial-scale=1.0" />\
&#x20;   \<meta\
&#x20;     name="description"\
&#x20;     content="Search FileSure's sample company directory by registered name, previous name, or CIN."\
&#x20;   />\
&#x20;   \<meta name="theme-color" content="#f7f9fc" />\
&#x20;   \<title>Company Search | FileSure\</title>\
&#x20; \</head>\
&#x20; \<body>\
&#x20;   \<div id="root">\</div>\
&#x20;   \<script type="module" src="/src/main.tsx">\</script>\
&#x20; \</body>\
\</html>\
\
Invoke-WebRequest : The operation has timed out.\
At line:2 char:128\
\+ ... t; $entry = Invoke-WebRequest -Uri 'http\://localhost:5174/src/main.ts ...\
\+                 \~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\~\
&#x20;   \+ CategoryInfo          : InvalidOperation: (System.Net.HttpWebRequest:HttpWebRequest) [Invoke-WebRequest], WebExc \
&#x20;  eption\
&#x20;   \+ FullyQualifiedErrorId : WebCmdletWebResponseException,Microsoft.PowerShell.Commands.InvokeWebRequestCommand\
&#x20;\


this is taking to much time to fix this error\
just identify analyze what is causing the error and tell me

8:00 pm

`Thought for 13s`

The app is blank because **the browser receives the HTML shell, but the React app never mounts**—the page title loads while `#root` stays empty.



The strongest cause I found is **conflicting Vite dev-server processes and a malformed earlier launch**:

- The earlier command `npm run`
  - ` dev -- --host 127.0.0.1` appeared in the output as `vite 127.0.0.1`, so Vite treated `127.0.0.1` as a project root instead of a host argument.
  - That left a server on port **5173**. A later `npm run dev` reported that port was occupied and started on **5174**. I confirmed Vite processes were listening on both ports.
  - Requests to the app’s TSX entrypoint then timed out, so React could not render.

  I also found and corrected a separate React entrypoint issue: it used a default `react-dom/client` import instead of the named `createRoot` export. The production build passed afterward, but the browser still showed an empty root, so **I can’t claim the app is running correctly yet**. The remaining failure appears to be in the dev-server/module-serving path, not in the CSV or styling.

  -

  &#x20;write a prompt to fix this error ide is not fixing this problem for so long

## Assistant (2026-12-28 20:03 GMT+5:30)

I think Antigravity is going in circles. It is making assumptions, changing code, and restarting servers without identifying the actual root cause.

We need to force it to behave like a **senior debugging engineer**, not a code generator.

Copy this entire prompt into Antigravity Agent mode.

#### Master debugging prompt

<WritingBlock id="85321" variant="standard">Act as a Senior React/Vite Debugging Engineer. Your task is to identify and FIX the actual reason why my FileSure Company Search application is not running.

IMPORTANT: Previous debugging attempts have wasted considerable time. Do not repeat them.

CURRENT SYMPTOMS:

1. Opening http://localhost:5174/ returns the Vite HTML page successfully.
2. The browser displays the page title: Company Search | FileSure.
3. However, the React application does not render. The page appears blank.
4. The HTML contains:
   <div id="root"></div>
   <script type="module" src="/src/main.tsx"></script>
5. A request to /src/main.tsx timed out.
6. Previously, Vite processes were reported on ports 5173 and 5174.
7. A previous attempt changed the React entrypoint import from a default import to the named createRoot import.
8. A production build reportedly passed, but the development application still did not render.

YOUR OBJECTIVE:

Find the actual root cause and make the application run successfully.

FOLLOW THIS DEBUGGING SEQUENCE:

PHASE 1 — INSPECT BEFORE MODIFYING

Inspect:
- package.json
- package-lock.json
- vite.config.js / vite.config.ts
- index.html
- src/main.tsx or src/main.jsx
- src/App.tsx or src/App.jsx
- All imported components.
- All imported CSS files.
- All dependencies.
- CSV loading and parsing code.

Check for:
- Incorrect React imports.
- Missing dependencies.
- Incorrect file paths.
- Invalid JSX or TSX.
- Circular imports.
- Runtime JavaScript exceptions.
- Incorrect Vite configuration.
- TypeScript compilation errors.
- Incorrect asset paths.
- CSV loading failures.
- Incorrect root element mounting.
- Missing or incorrect exports.

PHASE 2 — INVESTIGATE THE SERVER

This is a Windows environment.

1. Identify every process listening on ports 5173, 5174 and other relevant Vite ports.
2. Identify which process owns each port.
3. Check whether the processes belong to this project.
4. Inspect their terminal output for errors.
5. Do not blindly terminate all Node.js processes.
6. Stop only stale or conflicting Vite processes belonging to this project.
7. Check whether dependencies are installed correctly.
8. Verify the exact npm scripts.

Do not assume that multiple ports are automatically the root cause.

PHASE 3 — INVESTIGATE THE BLANK PAGE

Do not assume that receiving HTML means the application is working.

Verify each step:

1. Does the browser load /src/main.tsx?
2. Does Vite successfully transform the entrypoint?
3. Do all imported modules load?
4. Does React execute?
5. Does createRoot successfully mount the application?
6. Does App render without exceptions?
7. Does the browser console show any errors?
8. Are there failed network requests?

If possible, use browser inspection to examine the actual browser console and rendered DOM.

Do not rely only on the terminal output.

PHASE 4 — IDENTIFY THE ROOT CAUSE

Before changing anything, report:

- Exact error.
- File responsible.
- Why the error occurs.
- Why previous fixes did not solve it.

Distinguish confirmed causes from possible causes.

PHASE 5 — FIX THE APPLICATION

Make the smallest necessary changes.

Do not rewrite the entire project.
Do not redesign the UI.
Do not replace working components.
Do not remove existing functionality.
Do not change the dataset unnecessarily.
Do not install unnecessary dependencies.

Preserve:
- Company search.
- Fuzzy matching.
- Previous company name search.
- CIN search.
- State filtering.
- Status filtering.
- Company result cards.
- Responsive design.

PHASE 6 — VERIFY THE FIX

After making the changes:

1. Run npm install only if dependencies actually need installation.
2. Run the production build.
3. Start exactly ONE development server.
4. Use the correct Windows-compatible command:
   npm run dev -- --host 127.0.0.1
5. Verify the actual local URL printed by Vite.
6. Open the application in a browser.
7. Confirm that React renders visible content.
8. Test a company search.
9. Check the browser console.
10. Confirm there are no critical runtime errors.

A successful production build alone is NOT proof that the development application works.

STRICT RULES:

- Do not tell me that something is fixed without verifying it.
- Do not repeatedly restart the server without inspecting the error.
- Do not make random changes.
- Do not guess the root cause.
- Do not stop after generating a debugging report.
- You are responsible for implementing and verifying the fix.
- If one approach fails, investigate the underlying error instead of repeating the same approach.

FINAL RESPONSE:

Give me:
1. Confirmed root cause.
2. Files modified.
3. Exact changes made.
4. Commands executed.
5. Production build result.
6. Development server URL.
7. Browser verification result.
8. Any remaining issues.

START BY INSPECTING THE EXISTING PROJECT AND TERMINAL OUTPUT. DO NOT MODIFY CODE UNTIL YOU HAVE IDENTIFIED THE FAILURE.</WritingBlock>

#### One important thing

If Antigravity still fails, give it this additional instruction:

<WritingBlock id="85322" variant="standard">Stop attempting broad fixes.

I want a minimal isolation test.

Temporarily create a minimal React application that renders:

"FileSure React Mount Successful"

Use the existing Vite configuration and existing dependencies.

If this minimal application also fails, investigate the Vite, React, dependency or environment configuration.

If it works, progressively restore the original application components until the exact failing component or import is identified.

Do not permanently delete or overwrite my existing application code.

This is a debugging exercise, not a redesign task.</WritingBlock>

**My advice:** Use the second prompt if the first debugging attempt fails. It uses a technique called *binary isolation*: first check whether React itself works, then add the original components back until you identify exactly what breaks.

That is much better than letting AI randomly modify your project for another hour.

## User (2026-12-28 20:07 GMT+5:30)

_[attachment: Pasted text.txt]_

## Assistant (2026-12-28 20:07 GMT+5:30)

What would you like to do next? We can continue debugging the FileSure project or review the current code and identify the exact issue.

## User (2026-12-28 20:07 GMT+5:30)

tell him to fix

## Assistant (2026-12-28 20:07 GMT+5:30)

Paste this prompt into Antigravity. It tells it to **find the actual cause and fix the blank screen**, not just keep suggesting possible causes.

<WritingBlock id="63821" variant="standard">The FileSure Company Search project is still showing a blank page in the browser. I need you to FIX it now.

Do not just explain possible causes or give me debugging suggestions. Inspect the actual project, identify the confirmed root cause, make the necessary code changes, and verify that the application works.

##### Step 1: Find the root cause
Inspect:
- `package.json` and dependencies
- `index.html`
- `vite.config.*`
- `src/main.tsx`
- `src/App.tsx`
- All components, CSS files, and modules imported by the app
- CSV loading and parsing logic

Check for:
- React mounting failures
- Incorrect imports or exports
- Missing dependencies
- Runtime JavaScript errors
- Broken component imports
- Circular dependencies
- TypeScript/TSX errors
- CSV loading errors that crash rendering
- Incorrect Vite configuration
- Incorrect entry-point paths

##### Step 2: Isolate the failure if necessary
If you cannot identify the issue immediately:
1. Temporarily test a minimal React component.
2. Check whether React mounts successfully.
3. If it works, restore the original components incrementally.
4. Identify the exact component or import causing the failure.
5. Fix that specific issue.

Do not delete the original project or replace the entire application with a demo.

##### Step 3: Fix the project
- Make the smallest necessary changes.
- Preserve the existing UI, design, features, and search functionality.
- Do not remove features to make the application run.
- Handle errors gracefully rather than allowing the entire page to become blank.

##### Step 4: Verify everything
1. Run the production build.
2. Start exactly one Vite development server.
3. Open the actual application in the browser.
4. Confirm that the React interface is visible.
5. Test company search using current names, previous names, and CIN/company numbers.
6. Test state and status filters.
7. Check that no critical browser console or network errors remain.

##### Important
Do not tell me that the issue is fixed just because the production build succeeds. A successful build does not prove that the browser renders the application.

I want you to actually open the running application and verify that it works.

##### Final report
Tell me:
1. The exact root cause.
2. Which files you changed.
3. What you changed and why.
4. Whether the production build passed.
5. The working local URL.
6. Whether you personally verified the UI and search functionality in the browser.

Start investigating and fixing it now. Do not stop after identifying the problem.</WritingBlock>

**Important:** Don't let it simply replace your app with a basic React page. The original FileSure search application must work, with all its existing features preserved.

## User (2026-12-29 00:31 GMT+5:30)

any network settings that need to be checked because its not working in edge brave and chrome so not browsers fault + code is also correct

## Assistant (2026-12-29 00:31 GMT+5:30)

Yes. Since the same issue occurs in **Edge, Brave, and Chrome**, we should investigate Windows networking, localhost resolution, port binding, firewall, proxy/VPN, and the development environment.

One important distinction: if the browser displays the Vite HTML shell but the React app is blank, the server is at least responding to the initial request. If `/src/main.tsx` times out, that suggests a problem serving the JavaScript module or something blocking that request. It does **not** automatically mean the React code is correct or that the firewall is responsible.

#### 1. Check these Windows network settings

<box gap={3}>
  <row align=start gap={2}>
    <icon name="network" color="secondary" size="xl"/>
    <box flex="1" gap={1}>
      **Proxy settings**

      Windows Settings → Network & Internet → Proxy.

      - Turn off unintended manual proxy settings.
      - Check whether a setup script is enabled.
      - Don't change an organisation-managed proxy without permission.
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={2}>
    <icon name="shield-check" color="secondary" size="xl"/>
    <box flex="1" gap={1}>
      **Firewall / antivirus**

      Check Windows Defender Firewall and any third-party antivirus for rules affecting Node.js or the Vite development server. Don't permanently disable your firewall.
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={2}>
    <icon name="globe" color="secondary" size="xl"/>
    <box flex="1" gap={1}>
      **Hosts file**

      Open `C:\Windows\System32\drivers\etc\hosts` as administrator.

      Check that these entries exist and aren't commented out:

      ```text
      127.0.0.1 localhost
      ::1 localhost
      ```
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={2}>
    <icon name="wifi" color="secondary" size="xl"/>
    <box flex="1" gap={1}>
      **VPN and network filtering**

      Temporarily disconnect VPNs, traffic-filtering applications, or third-party web protection to test whether they interfere with local connections.
    </box>
  </row>
</box>

#### 2. Run these diagnostic commands

Ask Antigravity to run the following in Windows PowerShell, from your project environment.

**A. Check which process owns ports 5173 and 5174**

```powershell
Get-NetTCPConnection -State Listen |
Where-Object {$_.LocalPort -in 5173,5174} |
Select-Object LocalAddress,LocalPort,OwningProcess
```

**B. Check localhost resolution**

```powershell
ping localhost
ping 127.0.0.1
```

**C. Test both addresses**

```powershell
curl.exe -v http://localhost:5173/
curl.exe -v http://127.0.0.1:5173/
curl.exe -v http://localhost:5174/
curl.exe -v http://127.0.0.1:5174/
```

**D. Test whether Vite can serve the React entry module**

```powershell
curl.exe -v http://127.0.0.1:5173/src/main.tsx
```

Use the actual port shown by the running server.

#### 3. Give Antigravity this additional instruction

<WritingBlock id="63822" variant="standard">Investigate the possibility of a Windows networking or local development environment issue.

The FileSure application fails in Edge, Brave, and Chrome. Do not assume this is a browser-specific issue.

Perform these checks:

1. Inspect localhost resolution using nslookup and ping.
2. Check the Windows hosts file for localhost mappings.
3. Inspect active listeners on ports 5173 and 5174, including their process IDs and bind addresses.
4. Check whether multiple Vite servers or stale Node processes are running.
5. Compare HTTP requests to localhost and 127.0.0.1.
6. Test the root URL and /src/main.tsx using curl.exe.
7. Check whether the JavaScript module request is timing out, returning an error, or being served successfully.
8. Inspect Windows proxy settings and relevant VPN/security software interference.
9. Inspect firewall rules affecting Node.js and local development ports.
10. Check whether the project is running inside WSL, a container, or a restricted IDE environment, and whether port forwarding is configured correctly.

Use the test results to identify the failing layer:

- DNS/localhost resolution
- TCP connection / port listener
- Vite HTTP server
- JavaScript module transformation and delivery
- React mounting and rendering

Do not randomly change network settings. Do not disable security protections permanently. Make only evidence-based changes.

If localhost fails but 127.0.0.1 works, investigate IPv4/IPv6 resolution and binding.

If the root URL works but /src/main.tsx fails, investigate Vite module serving, transformation, imports, and the IDE environment.

If curl works but browsers fail, investigate proxy, security filtering, and browser-independent system-level interception.

Fix the confirmed cause and verify the application in the browser.</WritingBlock>

#### 4. Send me these four results

These will help narrow the problem down much faster.

{@body const [root,setRoot] = DIL.useState("HTML loads, React page is blank")}
{@body const [module,setModule] = DIL.useState("Times out")}
{@body const [address,setAddress] = DIL.useState("Not tested")}
{@body const [environment,setEnvironment] = DIL.useState("Windows directly")}
<box border radius="lg" padding={3} gap={3}>
  **1. What exactly happens?**
  <radio-group direction="col" value={root} onChange={setRoot}>
    <radio value="HTML loads, React page is blank">HTML loads, React page is blank</radio>
    <radio value="Browser says site can't be reached">Site can't be reached</radio>
    <radio value="Loading spinner continues forever">Loading forever</radio>
  </radio-group>
  <divider color="subtle"/>
  **2. What happens when requesting `/src/main.tsx`?**
  <radio-group direction="col" value={module} onChange={setModule}>
    <radio value="Loads successfully">Loads successfully</radio>
    <radio value="Times out">Times out</radio>
    <radio value="Returns 404 or 500">Returns 404 or 500</radio>
    <radio value="Not tested">Not tested</radio>
  </radio-group>
  <divider color="subtle"/>
  **3. Does this URL work?**

  `http://127.0.0.1:5173/`
  <radio-group direction="col" value={address} onChange={setAddress}>
    <radio value="Works">Works</radio>
    <radio value="Does not work">Doesn't work</radio>
    <radio value="Not tested">Not tested</radio>
  </radio-group>
  <divider color="subtle"/>
  **4. Where is Antigravity running?**
  <radio-group direction="col" value={environment} onChange={setEnvironment}>
    <radio value="Windows directly">Windows directly</radio>
    <radio value="WSL">WSL</radio>
    <radio value="Docker/container">Docker/container</radio>
    <radio value="Remote/cloud environment">Remote/cloud environment</radio>
    <radio value="Not sure">Not sure</radio>
  </radio-group>
  <button block onClick={()=>GenUI.issueNewTurn("FileSure troubleshooting results:\n1. "+root+"\n2. "+module+"\n3. "+address+"\n4. "+environment)}>Submit results</button>
</box>

**My recommendation:** Don't reset Windows networking, Winsock, or reinstall Node yet. First establish whether the failure is at the TCP connection, Vite module delivery, or React rendering layer. That will prevent unnecessary changes. <Cite refs={["turn656243search0","turn656243search4","turn656243search9"]}/>

## User (2026-12-29 14:03 GMT+5:30)

wrote all the 8 prompts site created now i want to deploy on vercel but my github is in this laptop and project i built is in another so accrodingly

## Assistant (2026-12-29 14:03 GMT+5:30)

Perfect. You can deploy the FileSure project even though **your GitHub account is logged in on Laptop 1 and the project is saved on Laptop 2**.

You do NOT need to transfer the project to the laptop where GitHub is logged in. GitHub connects both laptops through the internet.

We'll do it in two stages.

#### Step 1: Create a GitHub repository on Laptop 1

On the laptop where you're logged into GitHub:

1. Open <Link url="https://github.com/new" title="GitHub – Create a new repository"/>.
2. Repository name: `filesure-company-search`
3. Description: `Intelligent company search engine with fuzzy matching and historical company name search.`
4. Select **Public** (important for your assignment).
5. Leave Add README, .gitignore and License unchecked.
6. Click **Create repository**.

<AsyncImage query="GitHub create a new repository page public private repository initialize README screenshot" aspectRatio="16:9" width="100%" />

After creating it, GitHub will show a repository URL similar to:

`https://github.com/YOUR_USERNAME/filesure-company-search.git`

Copy that URL.

#### Step 2: Push the project from Laptop 2

Go to the laptop where you built the project in Antigravity.

Open the project folder in the terminal.

First, check whether Git is already initialized:

```powershell
git status
```

If it says the directory is not a Git repository, run:

```powershell
git init
```

Now create a `.gitignore` file if one doesn't already exist. Make sure it contains:

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
.DS_Store
```

Then run:

```powershell
git add .
git commit -m "Initial FileSure company search implementation"
```

Connect your GitHub repository:

```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/filesure-company-search.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

If `origin` already exists, use:

```powershell
git remote set-url origin https://github.com/YOUR_USERNAME/filesure-company-search.git
```

Then push:

```powershell
git push -u origin main
```

If GitHub asks you to authenticate, complete the browser sign-in or Git Credential Manager flow on Laptop 2. Being logged in on Laptop 1 alone does not automatically authenticate Laptop 2.

<badge color="success">Expected result</badge> Your complete FileSure project should now appear in your public GitHub repository.

#### Step 3: Deploy on Vercel using Laptop 1

Once the code is on GitHub, switch to Laptop 1.

1. Open <Link url="https://vercel.com/new" title="Vercel – New Project"/>.
2. Sign in using GitHub.
3. Select **Import Git Repository**.
4. Find `filesure-company-search`.
5. Click **Import**.

<AsyncImage query="Vercel import Git repository new project deployment screen screenshot" aspectRatio="16:9" width="100%"/>

For a standard React + Vite project, use these settings:

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Root Directory | `./` |

Click **Deploy**.

Vercel will build your project and provide a public URL.

#### Step 4: Verify the deployed website

Test these things on the public URL:

- Search by current company name.
- Search by previous company name.
- Search by CIN/company number.
- Try misspelled company names.
- Filter by state and company status.
- Test on mobile.

Also make sure your `ai-chats/` folder and required assignment files are included in GitHub.

---

#### Let's do this one step at a time.

**First, tell me:**

{@body const [choice,setChoice] = DIL.useState("I can create a GitHub repository on Laptop 1")}
<box border radius="lg" padding={3} gap={3}>
  **Have you created the GitHub repository yet?**
  <radio-group direction="col" value={choice} onChange={setChoice}>
    <radio value="I can create a GitHub repository on Laptop 1">No, I'll create it now on Laptop 1.</radio>
    <radio value="I already created the GitHub repository">Yes, repository already created.</radio>
    <radio value="I want to transfer the project manually first">I want to transfer the project manually first.</radio>
  </radio-group>
  <button block onClick={()=>GenUI.issueNewTurn(choice)}>Continue</button>
</box>

We'll get it deployed without disturbing the working project on your other laptop.

*Exported from ChatGPT with [GPT Master](https://gptmaster.app/go/cws?utm_source=export&utm_medium=markdown_footer&utm_campaign=chat_export) on 2026-12-30*
