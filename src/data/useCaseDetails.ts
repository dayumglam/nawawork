// Auto-generated from Figma section 6256:6859 (Use Cases / Detail).
export type StepOwner = 'Your team' | 'Agents' | 'Automatic';

export interface UseCaseDetail {
  slug: string;
  category: string;
  heading: string;
  desc: string;
  illustration: string;
  situationHeading: string;
  situationDesc: string;
  withoutPoints: string[];
  withPoints: string[];
  steps: { title: string; desc: string; who: StepOwner }[];
  facts: { value: string; label: string }[];
  footnote: string;
  more: { category: string; slug: string; title: string; desc: string }[];
}

export const USE_CASE_DETAILS: Record<string, UseCaseDetail> = {
  "small-feature-backlog": {
    "slug": "small-feature-backlog",
    "category": "Speed",
    "heading": "Clear the\nsmall-feature backlog",
    "desc": "Autopilot takes small tickets to staging.\nYour team keeps the bigger decisions.",
    "illustration": "/images/v3/use-cases/small-feature-backlog.svg",
    "situationHeading": "Small tickets wait behind big ones",
    "situationDesc": "A one-line change can sit for weeks\nbecause nobody has time to pick it up.",
    "withoutPoints": [
      "Small requests queue behind large projects",
      "Engineers switch context for minor changes",
      "Users wait for fixes that take minutes"
    ],
    "withPoints": [
      "Autopilot plans, builds and tests small tickets",
      "Bigger tickets still wait for your approval",
      "Every change passes the same checks"
    ],
    "steps": [
      {
        "title": "Pick the tickets",
        "desc": "Mark which small tickets Autopilot may take.",
        "who": "Your team"
      },
      {
        "title": "Plan the change",
        "desc": "The Planner lists files, tests and risks.",
        "who": "Agents"
      },
      {
        "title": "Approve the plan",
        "desc": "Autopilot approves plans within the limits you set.",
        "who": "Automatic"
      },
      {
        "title": "Build, tests first",
        "desc": "Tests fail first, then the code makes them pass.",
        "who": "Agents"
      },
      {
        "title": "Release to staging",
        "desc": "The ticket lands on staging once all checks pass.",
        "who": "Automatic"
      }
    ],
    "facts": [
      {
        "value": "~5 min",
        "label": "From ticket to staging, for a small endpoint"
      },
      {
        "value": "$0.42",
        "label": "AI cost of that ticket"
      },
      {
        "value": "0",
        "label": "Production releases made by Autopilot"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Speed",
        "slug": "errors-to-tickets",
        "title": "Turn staging errors into fixes",
        "desc": "A Sentry error opens a ticket, a test reproduces it, and the fix comes back for review."
      },
      {
        "category": "Speed",
        "slug": "new-internal-app",
        "title": "Build a new internal app",
        "desc": "Upload the requirement and get a backlog your team can start on."
      },
      {
        "category": "Speed",
        "slug": "fix-red-ci",
        "title": "Fix red CI automatically",
        "desc": "The Fixer reads the log and repairs the build, within the attempts you allow."
      }
    ]
  },
  "errors-to-tickets": {
    "slug": "errors-to-tickets",
    "category": "Speed",
    "heading": "Turn staging\nerrors into fixes",
    "desc": "A Sentry error opens a ticket, a test reproduces\nit, and the fix comes back for review.",
    "illustration": "/images/v3/use-cases/errors-to-tickets.svg",
    "situationHeading": "Errors are found, then forgotten",
    "situationDesc": "An alert only helps when someone turns\nit into a ticket, a test and a fix.",
    "withoutPoints": [
      "Alerts pile up with no owner",
      "Bugs are hard to reproduce later",
      "Fixes ship without a test"
    ],
    "withPoints": [
      "Each new error opens a ticket with its trace",
      "A test reproduces the error first",
      "Your team reviews the fix before release"
    ],
    "steps": [
      {
        "title": "Sentry finds an error",
        "desc": "New staging errors come in, capped per hour.",
        "who": "Automatic"
      },
      {
        "title": "Triage opens a ticket",
        "desc": "The error trace is attached.",
        "who": "Agents"
      },
      {
        "title": "The Planner writes a fix plan",
        "desc": "It names the files to change and the test to write.",
        "who": "Agents"
      },
      {
        "title": "Approve the plan",
        "desc": "By your team, or by Autopilot if you turn it on.",
        "who": "Your team"
      },
      {
        "title": "Reproduce, then fix",
        "desc": "The test fails on the error, then passes with the fix.",
        "who": "Agents"
      },
      {
        "title": "Release to staging",
        "desc": "You release after CI and the AI review.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "1",
        "label": "Test that reproduces the error, written first"
      },
      {
        "value": "3",
        "label": "Retries at most when a fix fails"
      },
      {
        "value": "0",
        "label": "Changes to main until you release"
      }
    ],
    "footnote": "These are product limits. This flow has no test numbers yet.",
    "more": [
      {
        "category": "Speed",
        "slug": "new-internal-app",
        "title": "Build a new internal app",
        "desc": "Upload the requirement and get a backlog your team can start on."
      },
      {
        "category": "Speed",
        "slug": "fix-red-ci",
        "title": "Fix red CI automatically",
        "desc": "The Fixer reads the log and repairs the build, within the attempts you allow."
      },
      {
        "category": "Speed",
        "slug": "no-tracker",
        "title": "Start without Jira or Linear",
        "desc": "Use the built-in backlog from day one. No other tracker needed."
      }
    ]
  },
  "new-internal-app": {
    "slug": "new-internal-app",
    "category": "Speed",
    "heading": "Build a new\ninternal app",
    "desc": "Upload the requirement and get a\nbacklog your team can start on.",
    "illustration": "/images/v3/use-cases/new-internal-app.svg",
    "situationHeading": "Weeks pass before the first ticket",
    "situationDesc": "New apps start slowly because the\ndocument has to become work first.",
    "withoutPoints": [
      "Requirements are read by hand, line by line",
      "Gaps show up in the middle of the build",
      "Stories and tests are written late"
    ],
    "withPoints": [
      "Agents read every section of the document",
      "Unclear parts become client questions",
      "Stories arrive with test cases attached"
    ],
    "steps": [
      {
        "title": "Upload the requirement",
        "desc": "A PDF or text document is enough.",
        "who": "Your team"
      },
      {
        "title": "Find the gaps",
        "desc": "The Analyst drafts questions with suggested answers.",
        "who": "Agents"
      },
      {
        "title": "Answer the questions",
        "desc": "Your team and the client settle what is unclear.",
        "who": "Your team"
      },
      {
        "title": "Write the backlog",
        "desc": "Stories and test cases for backend and frontend.",
        "who": "Agents"
      },
      {
        "title": "Approve the first plan",
        "desc": "Files, tests and risks are listed before any code.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "10",
        "label": "Sections read in the first document"
      },
      {
        "value": "29 s",
        "label": "To the first plan"
      },
      {
        "value": "$0.65",
        "label": "AI cost of the first ticket"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Speed",
        "slug": "fix-red-ci",
        "title": "Fix red CI automatically",
        "desc": "The Fixer reads the log and repairs the build, within the attempts you allow."
      },
      {
        "category": "Speed",
        "slug": "no-tracker",
        "title": "Start without Jira or Linear",
        "desc": "Use the built-in backlog from day one. No other tracker needed."
      },
      {
        "category": "Speed",
        "slug": "small-feature-backlog",
        "title": "Clear the small-feature backlog",
        "desc": "Autopilot takes small tickets to staging. Your team keeps the bigger decisions."
      }
    ]
  },
  "fix-red-ci": {
    "slug": "fix-red-ci",
    "category": "Speed",
    "heading": "Fix red CI\nautomatically",
    "desc": "The Fixer reads the log and repairs the\nbuild, within the attempts you allow.",
    "illustration": "/images/v3/use-cases/fix-red-ci.svg",
    "situationHeading": "A red build stops everyone",
    "situationDesc": "One failing check can block a pull request\nuntil someone digs through the log.",
    "withoutPoints": [
      "Pull requests wait on failing checks",
      "Someone has to read long CI logs",
      "The same small breaks keep coming back"
    ],
    "withPoints": [
      "The Fixer reads the CI log for you",
      "It stops at the attempt limit you set",
      "AI review and secret scan still run after"
    ],
    "steps": [
      {
        "title": "A pull request is opened",
        "desc": "The Builder opens it from a ticket.",
        "who": "Agents"
      },
      {
        "title": "CI fails",
        "desc": "The failing tests are listed.",
        "who": "Automatic"
      },
      {
        "title": "The Fixer repairs it",
        "desc": "It reads the log and changes the code.",
        "who": "Agents"
      },
      {
        "title": "CI turns green",
        "desc": "All tests pass again.",
        "who": "Automatic"
      },
      {
        "title": "Review and secret scan",
        "desc": "Both run side by side.",
        "who": "Agents"
      },
      {
        "title": "Release to staging",
        "desc": "The release stays with your team.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "1",
        "label": "Attempt limit, set by you"
      },
      {
        "value": "2",
        "label": "Checks after CI turns green: AI review and secret scan"
      },
      {
        "value": "0",
        "label": "Changes to main during the repair"
      }
    ],
    "footnote": "These are product limits. This flow has no test numbers yet.",
    "more": [
      {
        "category": "Speed",
        "slug": "no-tracker",
        "title": "Start without Jira or Linear",
        "desc": "Use the built-in backlog from day one. No other tracker needed."
      },
      {
        "category": "Speed",
        "slug": "small-feature-backlog",
        "title": "Clear the small-feature backlog",
        "desc": "Autopilot takes small tickets to staging. Your team keeps the bigger decisions."
      },
      {
        "category": "Speed",
        "slug": "errors-to-tickets",
        "title": "Turn staging errors into fixes",
        "desc": "A Sentry error opens a ticket, a test reproduces it, and the fix comes back for review."
      }
    ]
  },
  "no-tracker": {
    "slug": "no-tracker",
    "category": "Speed",
    "heading": "Start without\nJira or Linear",
    "desc": "Use the built-in backlog from day\none. No other tracker needed.",
    "illustration": "/images/v3/use-cases/no-tracker.svg",
    "situationHeading": "Setup should not delay the work",
    "situationDesc": "A new project often waits for a\ntracker, its access and its rules.",
    "withoutPoints": [
      "A tracker has to be bought and set up",
      "Access requests slow down the first week",
      "Work starts in chats and spreadsheets"
    ],
    "withPoints": [
      "The backlog is ready inside NawaWork",
      "Tickets come from a document, an error or by hand",
      "Linear can be connected later"
    ],
    "steps": [
      {
        "title": "Create a project",
        "desc": "Connect the repository you want to work in.",
        "who": "Your team"
      },
      {
        "title": "Add the first ticket",
        "desc": "Upload a document, or write the ticket by hand.",
        "who": "Your team"
      },
      {
        "title": "Plan each ticket",
        "desc": "Agents list files, tests and risks.",
        "who": "Agents"
      },
      {
        "title": "Approve and build",
        "desc": "Work starts after your approval.",
        "who": "Your team"
      },
      {
        "title": "Follow it on the board",
        "desc": "Tickets move by themselves as the work is done.",
        "who": "Automatic"
      }
    ],
    "facts": [
      {
        "value": "0",
        "label": "Other trackers required"
      },
      {
        "value": "3",
        "label": "Ways to create a ticket"
      },
      {
        "value": "4",
        "label": "Tools connected today: GitHub, Slack, Linear, Sentry"
      }
    ],
    "footnote": "Based on how the product works today.",
    "more": [
      {
        "category": "Speed",
        "slug": "small-feature-backlog",
        "title": "Clear the small-feature backlog",
        "desc": "Autopilot takes small tickets to staging. Your team keeps the bigger decisions."
      },
      {
        "category": "Speed",
        "slug": "errors-to-tickets",
        "title": "Turn staging errors into fixes",
        "desc": "A Sentry error opens a ticket, a test reproduces it, and the fix comes back for review."
      },
      {
        "category": "Speed",
        "slug": "new-internal-app",
        "title": "Build a new internal app",
        "desc": "Upload the requirement and get a backlog your team can start on."
      }
    ]
  },
  "ai-code-quality": {
    "slug": "ai-code-quality",
    "category": "Quality",
    "heading": "Use AI code without\nlosing quality",
    "desc": "Tests come first. CI and an AI reviewer\nthen check every pull request.",
    "illustration": "/images/v3/use-cases/ai-code-quality.svg",
    "situationHeading": "AI code needs proof, not trust",
    "situationDesc": "“No tests. Who dares to merge?” is what\nwe hear most from enterprise teams.",
    "withoutPoints": [
      "AI code arrives without tests",
      "Reviewers check everything by hand",
      "Weak output is redone from scratch"
    ],
    "withPoints": [
      "Every ticket starts with a failing test",
      "CI and an AI reviewer check each pull request",
      "Your team sees the proof before release"
    ],
    "steps": [
      {
        "title": "Write the tests",
        "desc": "They fail at first, which proves they test something.",
        "who": "Agents"
      },
      {
        "title": "Write the code",
        "desc": "The code makes the tests pass.",
        "who": "Agents"
      },
      {
        "title": "Run CI",
        "desc": "Lint, typecheck, tests and secret scan.",
        "who": "Automatic"
      },
      {
        "title": "AI review",
        "desc": "The Reviewer comments on the diff and gives a verdict.",
        "who": "Agents"
      },
      {
        "title": "Release to staging",
        "desc": "You see the diff, checks, proof and cost in one panel.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "79/84",
        "label": "Tickets reached staging in testing"
      },
      {
        "value": "4",
        "label": "Mandatory CI gates on every ticket"
      },
      {
        "value": "1.6 h",
        "label": "Median lead time per ticket"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Quality",
        "slug": "knowledge-retention",
        "title": "Keep knowledge when teams change",
        "desc": "Decisions and context stay with the project, so new people start informed."
      },
      {
        "category": "Quality",
        "slug": "code-standards",
        "title": "One code standard across teams",
        "desc": "Write the rules once. An admin approves them and every agent follows."
      },
      {
        "category": "Governance",
        "slug": "clarify-requirements",
        "title": "Clarify client requirements",
        "desc": "Gaps show up before the build, as questions with suggested answers."
      }
    ]
  },
  "knowledge-retention": {
    "slug": "knowledge-retention",
    "category": "Quality",
    "heading": "Keep knowledge\nwhen teams change",
    "desc": "Decisions and context stay with the\nproject, so new people start informed.",
    "illustration": "/images/v3/use-cases/knowledge-retention.svg",
    "situationHeading": "Knowledge leaves with people",
    "situationDesc": "When someone moves on, the reasons\nbehind the code often go with them.",
    "withoutPoints": [
      "Decisions live in chats and in memory",
      "New people ask the same questions again",
      "Old choices are undone by accident"
    ],
    "withPoints": [
      "Decisions are stored with the project",
      "Agents read that context before they work",
      "New people can look up why, not only what"
    ],
    "steps": [
      {
        "title": "Add reference material",
        "desc": "Upload the documents your team relies on.",
        "who": "Your team"
      },
      {
        "title": "Work on tickets",
        "desc": "Each ticket adds its decisions to the project.",
        "who": "Agents"
      },
      {
        "title": "Link the context",
        "desc": "Related tickets, files and choices are connected.",
        "who": "Automatic"
      },
      {
        "title": "Read before work",
        "desc": "Agents check the project memory first.",
        "who": "Agents"
      },
      {
        "title": "Bring in new people",
        "desc": "They start from the same record.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "1",
        "label": "Shared memory per project"
      },
      {
        "value": "6",
        "label": "Built-in agents that read it"
      },
      {
        "value": "6",
        "label": "Custom agents you can add per project"
      }
    ],
    "footnote": "Based on how the product works today.",
    "more": [
      {
        "category": "Quality",
        "slug": "code-standards",
        "title": "One code standard across teams",
        "desc": "Write the rules once. An admin approves them and every agent follows."
      },
      {
        "category": "Quality",
        "slug": "ai-code-quality",
        "title": "Use AI code without losing quality",
        "desc": "Tests come first. CI and an AI reviewer then check every pull request."
      },
      {
        "category": "Governance",
        "slug": "clarify-requirements",
        "title": "Clarify client requirements",
        "desc": "Gaps show up before the build, as questions with suggested answers."
      }
    ]
  },
  "code-standards": {
    "slug": "code-standards",
    "category": "Quality",
    "heading": "One code standard\nacross teams",
    "desc": "Write the rules once. An admin approves\nthem and every agent follows.",
    "illustration": "/images/v3/use-cases/code-standards.svg",
    "situationHeading": "Every team writes code its own way",
    "situationDesc": "Standards kept in a wiki are easy\nto miss and hard to check.",
    "withoutPoints": [
      "Rules sit in documents few people open",
      "Reviews repeat the same comments",
      "Each repository drifts its own way"
    ],
    "withPoints": [
      "Rules are written once, as versioned skills",
      "An admin approves every version",
      "Agents follow the approved version"
    ],
    "steps": [
      {
        "title": "Write the rule",
        "desc": "Describe the standard in plain words.",
        "who": "Your team"
      },
      {
        "title": "Test it on old tickets",
        "desc": "See what would change before it goes live.",
        "who": "Agents"
      },
      {
        "title": "Approve the version",
        "desc": "Only an admin can approve it.",
        "who": "Your team"
      },
      {
        "title": "Apply it everywhere",
        "desc": "Agents use the approved rule on new tickets.",
        "who": "Agents"
      },
      {
        "title": "Keep the history",
        "desc": "Each ticket records the rule version it used.",
        "who": "Automatic"
      }
    ],
    "facts": [
      {
        "value": "1",
        "label": "Place to write the rules"
      },
      {
        "value": "6",
        "label": "Built-in agents that follow them"
      },
      {
        "value": "6",
        "label": "Custom agents you can add per project"
      }
    ],
    "footnote": "Based on how the product works today.",
    "more": [
      {
        "category": "Quality",
        "slug": "ai-code-quality",
        "title": "Use AI code without losing quality",
        "desc": "Tests come first. CI and an AI reviewer then check every pull request."
      },
      {
        "category": "Quality",
        "slug": "knowledge-retention",
        "title": "Keep knowledge when teams change",
        "desc": "Decisions and context stay with the project, so new people start informed."
      },
      {
        "category": "Governance",
        "slug": "clarify-requirements",
        "title": "Clarify client requirements",
        "desc": "Gaps show up before the build, as questions with suggested answers."
      }
    ]
  },
  "clarify-requirements": {
    "slug": "clarify-requirements",
    "category": "Governance",
    "heading": "Clarify client\nrequirements",
    "desc": "Gaps show up before the build, as\nquestions with suggested answers.",
    "illustration": "/images/v3/use-cases/clarify-requirements.svg",
    "situationHeading": "Unclear parts are found too late",
    "situationDesc": "“Ambiguity shows up mid-build” means rework,\nmissed deadlines and unhappy users.",
    "withoutPoints": [
      "Gaps are found while coding",
      "Questions go back and forth by email",
      "Teams guess, then redo the work"
    ],
    "withPoints": [
      "Every section is read before the build",
      "Each gap becomes a clear question",
      "Each question has a suggested answer"
    ],
    "steps": [
      {
        "title": "Upload the document",
        "desc": "Start from the version your client sent.",
        "who": "Your team"
      },
      {
        "title": "Read every section",
        "desc": "The Analyst marks what is unclear.",
        "who": "Agents"
      },
      {
        "title": "Draft the questions",
        "desc": "Each one comes with a suggested answer.",
        "who": "Agents"
      },
      {
        "title": "Decide with the client",
        "desc": "Accept the suggestion or write your own answer.",
        "who": "Your team"
      },
      {
        "title": "Update the stories",
        "desc": "Answers go straight into the stories and tests.",
        "who": "Agents"
      }
    ],
    "facts": [
      {
        "value": "10",
        "label": "Sections read in the first document"
      },
      {
        "value": "7",
        "label": "Client questions drafted"
      },
      {
        "value": "13",
        "label": "Stories written from it"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Governance",
        "slug": "audit-trail",
        "title": "Auditable decision trail",
        "desc": "Every approval and agent step is recorded, from paragraph to release."
      },
      {
        "category": "Governance",
        "slug": "delivery-reporting",
        "title": "Report delivery with numbers",
        "desc": "Lead time, deploys and failures per project, rated from Low to Elite."
      },
      {
        "category": "Cost",
        "slug": "ai-budget",
        "title": "Control AI cost per project",
        "desc": "Set a monthly budget. You get a warning at 90% and a hard stop at 100%."
      }
    ]
  },
  "audit-trail": {
    "slug": "audit-trail",
    "category": "Governance",
    "heading": "Auditable\ndecision trail",
    "desc": "Every approval and agent step is\nrecorded, from paragraph to release.",
    "illustration": "/images/v3/use-cases/audit-trail.svg",
    "situationHeading": "Nobody can say who decided",
    "situationDesc": "“We cannot see what the AI is doing” is\na hard answer to give an auditor.",
    "withoutPoints": [
      "Approvals are spread over chats and email",
      "It is unclear what the AI changed",
      "Audits take days of searching"
    ],
    "withPoints": [
      "Each step is recorded as it happens",
      "A requirement can be followed to its release",
      "Approvals show who and when"
    ],
    "steps": [
      {
        "title": "Start from a paragraph",
        "desc": "Each story links back to its source text.",
        "who": "Automatic"
      },
      {
        "title": "Record the plan",
        "desc": "The plan and its approval are kept together.",
        "who": "Your team"
      },
      {
        "title": "Log the agent work",
        "desc": "Rule versions and context are saved per ticket.",
        "who": "Agents"
      },
      {
        "title": "Keep the proof",
        "desc": "Tests, checks and the AI verdict stay on record.",
        "who": "Automatic"
      },
      {
        "title": "Release with a name",
        "desc": "The release shows who approved it.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "5",
        "label": "Linked stages, from paragraph to release"
      },
      {
        "value": "375",
        "label": "Agent runs in testing"
      },
      {
        "value": "1",
        "label": "Trail per ticket"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Governance",
        "slug": "delivery-reporting",
        "title": "Report delivery with numbers",
        "desc": "Lead time, deploys and failures per project, rated from Low to Elite."
      },
      {
        "category": "Governance",
        "slug": "clarify-requirements",
        "title": "Clarify client requirements",
        "desc": "Gaps show up before the build, as questions with suggested answers."
      },
      {
        "category": "Cost",
        "slug": "ai-budget",
        "title": "Control AI cost per project",
        "desc": "Set a monthly budget. You get a warning at 90% and a hard stop at 100%."
      }
    ]
  },
  "delivery-reporting": {
    "slug": "delivery-reporting",
    "category": "Governance",
    "heading": "Report delivery\nwith numbers",
    "desc": "Lead time, deploys and failures per\nproject, rated from Low to Elite.",
    "illustration": "/images/v3/use-cases/delivery-reporting.svg",
    "situationHeading": "Progress reports run on opinions",
    "situationDesc": "Progress, cost and proof are scattered,\nso every report starts from zero.",
    "withoutPoints": [
      "Status is collected by hand",
      "Numbers differ between teams",
      "Reports describe effort, not results"
    ],
    "withPoints": [
      "Four DORA metrics are measured per project",
      "Each one is rated from Low to Elite",
      "The numbers come from real releases"
    ],
    "steps": [
      {
        "title": "Connect the project",
        "desc": "Metrics start with the first release.",
        "who": "Your team"
      },
      {
        "title": "Measure each release",
        "desc": "Lead time, deploys and failures are counted.",
        "who": "Automatic"
      },
      {
        "title": "Rate the result",
        "desc": "Every metric gets a level from Low to Elite.",
        "who": "Automatic"
      },
      {
        "title": "Compare projects",
        "desc": "See which project needs attention.",
        "who": "Your team"
      },
      {
        "title": "Share the report",
        "desc": "Bring the same numbers to every meeting.",
        "who": "Your team"
      }
    ],
    "facts": [
      {
        "value": "4",
        "label": "DORA metrics per project"
      },
      {
        "value": "30",
        "label": "Days in each view"
      },
      {
        "value": "4",
        "label": "Levels, from Low to Elite"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Governance",
        "slug": "clarify-requirements",
        "title": "Clarify client requirements",
        "desc": "Gaps show up before the build, as questions with suggested answers."
      },
      {
        "category": "Governance",
        "slug": "audit-trail",
        "title": "Auditable decision trail",
        "desc": "Every approval and agent step is recorded, from paragraph to release."
      },
      {
        "category": "Cost",
        "slug": "ai-budget",
        "title": "Control AI cost per project",
        "desc": "Set a monthly budget. You get a warning at 90% and a hard stop at 100%."
      }
    ]
  },
  "ai-budget": {
    "slug": "ai-budget",
    "category": "Cost",
    "heading": "Control AI cost\nper project",
    "desc": "Set a monthly budget. You get a warning\nat 90% and a hard stop at 100%.",
    "illustration": "/images/v3/use-cases/ai-budget.svg",
    "situationHeading": "AI spend is hard to predict",
    "situationDesc": "A shared bill at the end of the month\ndoes not show what the money was for.",
    "withoutPoints": [
      "One bill for every project",
      "Nobody notices until the limit is passed",
      "Cost per feature is unknown"
    ],
    "withPoints": [
      "Each project has its own monthly budget",
      "A warning at 90%, a hard stop at 100%",
      "Tokens and spend are shown per ticket"
    ],
    "steps": [
      {
        "title": "Set the budget",
        "desc": "Choose a monthly amount for each project.",
        "who": "Your team"
      },
      {
        "title": "Work as usual",
        "desc": "Every agent run is counted.",
        "who": "Agents"
      },
      {
        "title": "Get the warning",
        "desc": "Your team is told when 90% is used.",
        "who": "Automatic"
      },
      {
        "title": "Raise it or wait",
        "desc": "Your team decides whether to add more.",
        "who": "Your team"
      },
      {
        "title": "Stop at the limit",
        "desc": "At 100%, agents stop until you change the budget.",
        "who": "Automatic"
      }
    ],
    "facts": [
      {
        "value": "~$1",
        "label": "Average AI cost per ticket"
      },
      {
        "value": "$0.65",
        "label": "AI cost of the first ticket"
      },
      {
        "value": "~70%",
        "label": "Saved by caching"
      }
    ],
    "footnote": "Numbers from internal testing on AWS Bedrock (Jakarta), December 2026.",
    "more": [
      {
        "category": "Speed",
        "slug": "small-feature-backlog",
        "title": "Clear the small-feature backlog",
        "desc": "Autopilot takes small tickets to staging. Your team keeps the bigger decisions."
      },
      {
        "category": "Speed",
        "slug": "errors-to-tickets",
        "title": "Turn staging errors into fixes",
        "desc": "A Sentry error opens a ticket, a test reproduces it, and the fix comes back for review."
      },
      {
        "category": "Speed",
        "slug": "new-internal-app",
        "title": "Build a new internal app",
        "desc": "Upload the requirement and get a backlog your team can start on."
      }
    ]
  }
};
