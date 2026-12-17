/* DEMO_CONTENT: sample articles, keyed by the slugs in `BLOG_POSTS`. */

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
  list?: string[];
}

export const BLOG_ARTICLES: Record<string, ArticleSection[]> = {
  "multi-stop-route-optimisation": [
    {
      paragraphs: [
        "A van with ten stops can drive them in more than three million different orders. Nobody checks them all, and neither does the software. Good tools find a strong answer quickly and leave the last word to a dispatcher who knows the roads.",
      ],
    },
    {
      heading: "Put your real limits in first",
      paragraphs: ["A route that ignores a limit is not a short route. It is a late one. Add these before you compare anything."],
      list: [
        "Delivery windows that you have promised to customers.",
        "Weight and volume for each vehicle.",
        "Driver hours, including breaks.",
        "Time at the stop: parking, stairs and signatures.",
      ],
    },
    {
      heading: "Measure the time at each stop",
      paragraphs: [
        "Most plans fail at the kerb and not on the road. If you allow four minutes for a stop that takes nine, the tenth customer is almost an hour late. Pull the actual times from last month and use the middle value for each type of stop.",
      ],
    },
    {
      heading: "Let drivers correct it",
      paragraphs: [
        "Ask drivers to note why they changed the order. A locked gate before eight, or a school street at three, is knowledge that no map has. Feed those notes back every week and the suggestions will improve. The drivers will trust them more, too.",
      ],
    },
  ],
  "real-time-tracking-roi": [
    {
      paragraphs: [
        "Live tracking is easy to like and hard to justify on a spreadsheet, because the savings land in several different budgets. Work through them one at a time, with your own figures, and the case becomes much clearer.",
      ],
    },
    {
      heading: "Where the savings usually are",
      paragraphs: ["Write down today's cost for each one before you switch anything on."],
      list: [
        "Idling: engine hours with the vehicle standing still, times your fuel cost.",
        "Phone calls: minutes spent each day asking drivers where they are.",
        "Failed deliveries: the cost of sending a vehicle back.",
        "Disputes: credits that you give because you cannot prove a time.",
      ],
    },
    {
      heading: "Run a fair test",
      paragraphs: [
        "Equip one depot for a month and compare it with a similar one that carries on as before. A before and after comparison at a single site is weaker, because seasons and volumes change as well. Keep the test small enough that you can check the numbers by hand.",
      ],
    },
    {
      heading: "Tell drivers what it is for",
      paragraphs: [
        "Tracking goes wrong when it feels like a trap. Say what you record, who sees it and how long you keep it. Then use it for something that helps drivers first, such as proving that they arrived on time.",
      ],
    },
  ],
  "warehouse-inventory-best-practices": [
    {
      paragraphs: [
        "When the system says twelve and the shelf says nine, everything after that is guesswork. Accurate stock depends on small habits that are repeated every day. These are the ones that tend to pay for themselves.",
      ],
    },
    {
      heading: "Count a little, often",
      paragraphs: [
        "A yearly count stops the building and tells you about mistakes from months ago. Cycle counting checks a few locations each day. Sort your stock by value and movement, then set how often to count each group.",
      ],
      list: [
        "A items: few lines, most of the value. Count monthly.",
        "B items: the middle group. Count every quarter.",
        "C items: many lines, little value. Count twice a year.",
      ],
    },
    {
      heading: "Get receiving right",
      paragraphs: [
        "An error at the door follows the stock everywhere. Scan each pallet against the order before it leaves the dock, and keep a marked space for anything that does not match. Solve those the same day, while the paperwork is still to hand.",
      ],
    },
    {
      heading: "Look for the cause",
      paragraphs: [
        "When a count is wrong, correcting the number is only half the job. Ask what happened. If the same shelf is wrong twice, the problem is probably a label, a unit of measure or a walking route, and a second count will not fix any of those.",
      ],
    },
  ],
  "supply-chain-resilience": [
    {
      paragraphs: [
        "You cannot stop a port from closing. You can decide today what you will do when it happens. Resilient teams are not better at predicting trouble. They have made more of their decisions in advance.",
      ],
    },
    {
      heading: "Find your single points of failure",
      paragraphs: ["Take your ten most important products and ask the same questions about each one."],
      list: [
        "Do we have a second supplier who has already shipped to us?",
        "Is there another route, and what does it cost?",
        "How many days of stock do we hold if nothing arrives?",
        "Who can approve the extra cost on a Sunday?",
      ],
    },
    {
      heading: "Write the plan on one page",
      paragraphs: [
        "For each weak point, note the trigger, the action and the owner. For example: if customs holds a load for more than 24 hours, the shift lead moves the next one to the second route. A plan that fits on a page is one that people will open.",
      ],
    },
    {
      heading: "Tell customers early",
      paragraphs: [
        "A delay that you announce is an inconvenience. A delay that the customer discovers is a broken promise. Send the new time as soon as you know it, even if it may move again, and say when the next update will come.",
      ],
    },
  ],
};
