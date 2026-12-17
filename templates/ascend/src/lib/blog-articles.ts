/* DEMO_CONTENT: sample articles, keyed by the slugs in `blogPosts`. */

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
  list?: string[];
}

export const blogArticles: Record<string, ArticleSection[]> = {
  "skills-based-hiring-2026": [
    {
      paragraphs: [
        "More job adverts now ask for what a person can do instead of where they studied. That changes the hiring team's work, and it changes yours too. The people who define skills, test them and record them usually sit in learning and development.",
        "If your company already keeps a skill matrix, you have most of what a skills-based hiring process needs. The gap is usually in how the two teams share it.",
      ],
    },
    {
      heading: "Start with the role, not the person",
      paragraphs: [
        "Pick one role that is hard to fill. Sit down with the hiring manager and list the skills someone needs in their first month, then the ones they could learn in their first six. The first list belongs in the advert. The second belongs in your onboarding plan.",
        "Keep the first list short. Five skills that you can test are worth more than fifteen that you can only ask about.",
      ],
    },
    {
      heading: "Agree on what each level looks like",
      paragraphs: [
        "A level only helps if two interviewers would give the same person the same one. Write one sentence per level that describes something you could watch a person do.",
      ],
      list: [
        "Beginner: completes the task with a guide and some help.",
        "Intermediate: completes the task alone and spots common mistakes.",
        "Advanced: handles unusual cases and explains the choices made.",
        "Expert: sets the standard and teaches others.",
      ],
    },
    {
      heading: "Close the loop after the hire",
      paragraphs: [
        "Use the interview scores as the first entry in the new starter's skill profile. Their learning plan then starts from evidence, not from a generic course list. Review it after ninety days with their manager. If the scores and the work disagree, fix the test before the next hire.",
      ],
    },
  ],
  "ai-coaching-at-scale": [
    {
      paragraphs: [
        "A good coach notices where you are stuck, picks one thing to work on and checks back next week. Few companies can offer that to everyone. AI tools can now cover part of the job, which leaves your human coaches free for the parts that need a person.",
      ],
    },
    {
      heading: "What the software does well",
      paragraphs: [
        "It is patient, it is there at eleven at night, and it can read a whole skill profile before it answers. Those strengths suit practice and repetition.",
      ],
      list: [
        "Suggesting the next lesson from the gaps in a skill profile.",
        "Running practice questions and explaining wrong answers.",
        "Summarising a week of learning before a one-to-one.",
      ],
    },
    {
      heading: "What it should leave alone",
      paragraphs: [
        "Career decisions, confidence and conflict need a manager or a mentor. So does any assessment that affects pay or promotion. Tell people plainly which parts are automated and who can see the results. If learners suspect their practice mistakes are being reported, they will stop practising.",
      ],
    },
    {
      heading: "Try it with one team",
      paragraphs: [
        "Choose a team with a clear skill gap and a manager who wants to take part. Record skill levels on day one, run the pilot for eight weeks, then measure again. Ask the team two questions at the end: did it help, and would you miss it? The second answer is usually the more honest one.",
      ],
    },
  ],
  "measuring-learning-roi": [
    {
      paragraphs: [
        "A completion rate tells you that people reached the last slide. It does not tell you whether they can now do something that they could not do before. That second question is the one your finance team cares about.",
      ],
    },
    {
      heading: "Work backwards from a business problem",
      paragraphs: [
        "Before you build a course, write down the problem in the words of the person who owns it. Support tickets take too long. New engineers need three months to ship. Then agree on the number that would move if the training worked, and write down what it is today.",
        "If nobody can name a number, the course may still be worth running. Just do not promise a return on it.",
      ],
    },
    {
      heading: "Measure in three steps",
      paragraphs: ["Each step answers a different question, and you need them in order."],
      list: [
        "Skill: can people do it now? Compare levels before and after.",
        "Use: are they doing it at work? Ask their manager a month later.",
        "Result: did the number move? Check it again after a quarter.",
      ],
    },
    {
      heading: "Be honest about cause",
      paragraphs: [
        "Plenty of things change in a quarter. Where you can, train one group first and compare it with a group that has not started. Where you cannot, say so in the report. A careful claim that holds up is worth more at budget time than a large one that falls apart.",
      ],
    },
  ],
  "microlearning-enterprise": [
    {
      paragraphs: [
        "Most people at work do not have a free hour. They have twelve minutes between meetings. Short lessons fit into that gap, and they are easier to find again when the skill is finally needed.",
      ],
    },
    {
      heading: "One lesson, one task",
      paragraphs: [
        "Cutting a long course into ten pieces does not make ten good lessons. Each lesson should end with the learner able to do one thing. If you cannot name the thing in a short sentence, the lesson is still too broad.",
        "A useful test is to start the title with a verb. Write a rollback plan. Read a balance sheet. Run a retrospective.",
      ],
    },
    {
      heading: "Build in a return visit",
      paragraphs: ["People forget most of what they see once. A simple rhythm helps."],
      list: [
        "Day one: the lesson, then three questions.",
        "Day three: two of those questions again, reworded.",
        "Day ten: a small task that uses the skill in real work.",
      ],
    },
    {
      heading: "Where long courses still win",
      paragraphs: [
        "Some subjects need time and a run-up. Statistics, security architecture and leadership all suffer when they are sliced too thin. Use short lessons to prepare for those courses and to follow them up, and let the course itself be as long as it needs to be.",
      ],
    },
  ],
  "scorm-is-dying": [
    {
      paragraphs: [
        "SCORM was designed when a course was a package that you opened in a browser window and closed when you were done. It records a score, a status and some time. For compliance training that is often enough. For anything else, it misses most of what happens.",
      ],
    },
    {
      heading: "What xAPI records instead",
      paragraphs: [
        "xAPI describes learning as short statements: a person did something, with a result. The activity can happen anywhere, in a course, a simulator, a code review or a workshop. The statements go to a learning record store, usually shortened to LRS, which any of your tools can read.",
      ],
    },
    {
      heading: "And where cmi5 fits",
      paragraphs: [
        "cmi5 is a set of rules on top of xAPI. It covers the parts that SCORM handled, such as how a course is launched and when it counts as finished. If you still want courses inside an LMS, it is the natural next step.",
      ],
    },
    {
      heading: "A calm way to move",
      paragraphs: ["You do not have to convert your library in one go."],
      list: [
        "Keep existing SCORM packages running where they are.",
        "Ask for cmi5 or xAPI in every new course you buy or build.",
        "Choose an LRS that lets you export everything.",
        "Retire old packages when their content is due for review anyway.",
      ],
    },
  ],
  "great-skill-migration": [
    {
      paragraphs: [
        "Roles are changing faster than job titles. The analyst who built reports by hand now checks reports that a model wrote. The title is the same, and the skills are not. A workforce plan that only counts job titles will miss that.",
      ],
    },
    {
      heading: "Sort skills into three groups",
      paragraphs: ["Take one department and go through its skill list with the people who do the work."],
      list: [
        "Growing: needed more often than a year ago.",
        "Steady: still needed, at about the same level.",
        "Fading: done by software now, or not done at all.",
      ],
    },
    {
      heading: "Look for short bridges",
      paragraphs: [
        "For each growing skill, ask who is already halfway there. Someone strong in data entry may know your data better than anyone else, which makes them a good candidate for data quality work. A short bridge costs less than a new hire, and it keeps knowledge in the building.",
      ],
    },
    {
      heading: "Tell people early",
      paragraphs: [
        "People can usually see when their work is changing. Silence makes them assume the worst. Share the three lists, explain what you will pay for and how much working time it gets, then publish the plan. Review it every six months, because the lists will have moved.",
      ],
    },
  ],
};
