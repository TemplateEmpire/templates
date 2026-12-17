/* DEMO_CONTENT: sample articles, keyed by the slugs in `BLOG_POSTS`. They are
   general pointers for a demo blog, not legal, tax or financial advice. */

export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
  list?: string[];
}

export const BLOG_ARTICLES: Record<string, ArticleSection[]> = {
  "sf-market-q1-2025": [
    {
      paragraphs: [
        "Every quarter brings a new set of headlines about the Bay Area. Most of them average a whole city into one number. Your clients are buying or selling on one street, so here is how to turn a market report into advice that they can use.",
      ],
    },
    {
      heading: "Three figures to pull first",
      paragraphs: ["Look them up in your own MLS, for the postcodes you work in."],
      list: [
        "Months of supply: active listings divided by sales in the last month.",
        "Median days on market, compared with the same month last year.",
        "Share of listings with a price cut in the last thirty days.",
      ],
    },
    {
      heading: "What they tell a seller",
      paragraphs: [
        "When supply is low and homes sell quickly, a seller can hold firm on price and choose between offers. When price cuts are climbing, the first two weeks matter most. Price it right on day one, because a home that lingers invites low offers.",
      ],
    },
    {
      heading: "What they tell a buyer",
      paragraphs: [
        "A buyer in a tight market needs their finance ready before the first viewing. A buyer in a slower one has time to inspect properly and room to ask for repairs. In both cases, show the figures for the neighbourhood and not for the city.",
        "Save the numbers each month. After a year you will have a local record that no headline can match.",
      ],
    },
  ],
  "ai-real-estate-tools-2025": [
    {
      paragraphs: [
        "There is an AI tool for every part of property work now, and no shortage of people selling them. The ones worth paying for share a trait: they take away typing and leave the decisions to you.",
      ],
    },
    {
      heading: "Good places to start",
      paragraphs: ["These jobs are repetitive, easy to check and low risk if the tool gets one wrong."],
      list: [
        "A first draft of a listing description, from your notes and photos.",
        "Sorting maintenance requests by trade and urgency.",
        "A summary of a long email thread before you call a client.",
        "Reminders for leases that are close to their end date.",
      ],
    },
    {
      heading: "Keep a person on these",
      paragraphs: [
        "Tenant screening, pricing and anything that touches fair housing rules need a human decision and a written reason. A model can repeat bias from the data that it learned from, and the responsibility stays with you.",
        "Check every listing draft against the property as well. A generated sentence about a garden that does not exist is still your sentence once it is published.",
      ],
    },
    {
      heading: "Test before you commit",
      paragraphs: [
        "Choose one job and time yourself doing it for a week. Use the tool for the next two weeks and time it again, with the corrections included. Keep it if the second number is clearly smaller. If it is close, the old way was fine.",
      ],
    },
  ],
  "first-time-buyer-guide-2025": [
    {
      paragraphs: [
        "First-time buyers do not know what they do not know, and most are too polite to say so. A clear order of events calms them down and saves you a lot of late calls. This is a simple version that you can adapt for your own area.",
      ],
    },
    {
      heading: "Before the first viewing",
      paragraphs: ["Get the money question answered early. It shapes everything that follows."],
      list: [
        "Speak to a lender and get a pre-approval letter.",
        "Set a monthly figure that feels comfortable, including tax and insurance.",
        "Put aside money for closing costs and for moving.",
        "Write two lists: must have, and nice to have.",
      ],
    },
    {
      heading: "Making the offer",
      paragraphs: [
        "Walk them through recent sales nearby so that the number makes sense to them. Explain each contingency in one plain sentence and say what they give up by removing it. If they seem rushed, slow the conversation down. Regret is much harder to fix later.",
      ],
    },
    {
      heading: "From offer to keys",
      paragraphs: [
        "Send a one-page timeline the day the offer is accepted, with the inspection, the appraisal, the final loan approval and the closing date. Update it every time a date moves. Remind them not to open new credit before closing.",
        "Then call a month after they move in. It is kind, and it is where referrals come from.",
      ],
    },
  ],
  "luxury-listing-photography": [
    {
      paragraphs: [
        "Most buyers meet a home on a phone screen. You have a few seconds and one lead image. Good preparation matters more than an expensive camera, and nearly all of it happens before the photographer arrives.",
      ],
    },
    {
      heading: "The day before",
      paragraphs: ["Walk through with the owner and deal with the small things that a lens exaggerates."],
      list: [
        "Clear the worktops and take everything off the fridge door.",
        "Replace dead bulbs, and match the colour of the light in each room.",
        "Clean the windows, inside and out.",
        "Move the cars and the bins out of sight.",
      ],
    },
    {
      heading: "Room by room",
      paragraphs: [
        "In the kitchen, shoot from the corner that shows the most worktop. In the living room, keep the camera at chest height so that the walls stay straight. Bedrooms look larger from the doorway. In a bathroom, close the lid and fold the towels, then check the mirror for the photographer.",
        "For the outside, pick the hour when the front of the house is lit. An evening shot with the lights on makes a strong second image.",
      ],
    },
    {
      heading: "Keep it truthful",
      paragraphs: [
        "Fix the exposure and straighten the lines. Do not remove a power cable or add grass. If you use virtual staging, label it on the image. A buyer who feels misled at the door will not make an offer.",
      ],
    },
  ],
  "mls-integration-guide": [
    {
      paragraphs: [
        "Typing the same listing into three systems is slow, and sooner or later one of the copies will be wrong. A feed from your MLS fixes both problems. This guide covers what to prepare, how to connect it and what to check afterwards.",
      ],
    },
    {
      heading: "What you need",
      paragraphs: ["Ask your MLS board for these before you open the settings page."],
      list: [
        "Permission to use the feed, usually with a signed agreement.",
        "The address of the feed and your access key.",
        "The list of fields that your board requires on each listing.",
      ],
    },
    {
      heading: "Connect and map the fields",
      paragraphs: [
        "Open Settings, choose Integrations and add your board. Match each field in the feed to the one in Leasemoor. Most names line up, but look closely at status, square footage and parking, as boards describe those differently.",
        "Start with a single listing. Check it side by side with the original, photos included, then turn on the rest.",
      ],
    },
    {
      heading: "After it goes live",
      paragraphs: [
        "Decide which system is in charge. If a price changes in both places, one of them has to win, and it should normally be the MLS. Look at the sync log once a week for the first month. Most problems come from a required field that someone left empty.",
      ],
    },
  ],
  "lead-nurture-strategies": [
    {
      paragraphs: [
        "Few people who fill in a form today are ready to move this month. The sale often goes to the agent who was still in touch, politely, when they were. That takes a system, because memory will not do it.",
      ],
    },
    {
      heading: "Reply first, then plan",
      paragraphs: [
        "Answer a new enquiry the same day, with an answer to the question that they asked. Then ask one thing back: when would you like to be in your new place? Their reply tells you which of the plans below to use.",
      ],
      list: [
        "Moving within three months: call weekly and send new listings as they appear.",
        "Moving within a year: send a short email every two weeks.",
        "Just looking: send one useful local update each month.",
      ],
    },
    {
      heading: "Two messages to borrow",
      paragraphs: [
        "After a viewing: \"Thanks for coming to see the house on Alder Street. What was the one thing that you would change about it? It will help me pick the next three.\"",
        "After a long silence: \"I have not heard from you in a while, and that is fine. Shall I keep sending homes in Noe Valley, or would you like a break?\"",
      ],
    },
    {
      heading: "Know when to stop",
      paragraphs: [
        "Put every contact in the pipeline with a next date. If there is no next date, the lead is already cold. When someone asks you to stop, do it at once and record it. The people who remain will be the ones who want to hear from you.",
      ],
    },
  ],
};
