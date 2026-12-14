window.SKYPOINT_TRAINING_MODULES = [
  {
    id: "slating-system",
    number: "01",
    service: "Youth sports photography",
    title: "Slating system",
    summary: "Match every player, order, and team accurately on picture day.",
    duration: "8 min",
    level: "Field essential",
    updated: "December 2026",
    keywords: ["slate", "order form", "team envelope", "late player", "league", "extra envelope", "bucket"],
    critical: {
      title: "Match each order to a face",
      body: "Photograph the player holding their own form. Check the face and order details before taking portraits. A basic league-paid package without a form is exempt. Extra purchases need a slate."
    },
    checklist: [
      {
        title: "Start a new team",
        items: [
          { id: "team-verify", label: "Verify the team name and division. Start with an empty bucket." },
          { id: "team-number", label: "Add your initials and a sequential team number." },
          { id: "team-envelope", label: "Photograph the first player holding the team envelope." }
        ]
      },
      {
        title: "For every player",
        items: [
          { id: "player-circle", label: "Circle purchased sections when time permits." },
          { id: "player-slate", label: "For each order, check that the face and form are clear in the same photo." },
          { id: "player-portraits", label: "Capture the regular portraits." },
          { id: "player-collect", label: "Collect the form in the active team’s bucket." }
        ]
      },
      {
        title: "Team photograph",
        items: [
          { id: "group-envelope", label: "Photograph the team envelope if time permits." },
          { id: "group-photo", label: "Capture the team photograph." }
        ]
      },
      {
        title: "Before the next team",
        items: [
          { id: "close-mark", label: "Mark late orders and missing slates." },
          { id: "close-group", label: "Transfer all forms into the matching envelope. Check that the bucket is empty." }
        ]
      }
    ],
    quickSteps: [
      {
        phase: "New team",
        title: "Identify the team",
        body: "Start with an empty bucket. Check the team name and division, add your initials and team number, then photograph the first player holding the envelope."
      },
      {
        phase: "Every player",
        title: "Face + readable form",
        body: "Circle purchased sections when time allows. Photograph the player holding the form at chest level. Check the slate, take the portraits and collect the form in the team bucket."
      },
      {
        phase: "Team photo",
        title: "Envelope, then group",
        body: "Photograph the team collection envelope, remove it, and take the regular team photograph. The envelope slate is optional only when running behind."
      },
      {
        phase: "Wrap",
        title: "Close out the team",
        body: "Mark late orders and missing slates. Transfer all forms into the matching team envelope and check that the bucket is empty before the next team."
      }
    ],
    sections: [
      {
        id: "materials",
        title: "Required materials",
        preview: "Forms, envelopes, an empty collection bucket, a marker and your camera kit.",
        blocks: [
          {
            type: "list",
            items: [
              "Standard order forms",
              "Team collection envelopes",
              "Empty collection bucket for the active team",
              "Universal Extra envelopes",
              "Pen or marker",
              "Camera and lighting equipment"
            ]
          }
        ]
      },
      {
        id: "starting-a-team",
        title: "Starting a new team",
        preview: "Verify the envelope, number the team, and make the first slate.",
        blocks: [
          {
            type: "steps",
            items: [
              "Check the team name and division on the team collection envelope. Ask the team representative to complete any missing information.",
              "Start with an empty bucket. Write your initials and a sequential team number on the envelope, such as WM-01 or WM-02. If you lose track, skip ahead to avoid duplicates.",
              "Photograph the first child holding the team envelope. They may hold their individual order form at the same time if both are readable, or you may take separate photos."
            ]
          }
        ]
      },
      {
        id: "individual-slating",
        title: "Individual player slating",
        preview: "Circle box numbers, capture a readable face-and-form slate, then make portraits.",
        blocks: [
          {
            type: "steps",
            items: [
              "Use the section numbers printed on the current order form.",
              "When time allows, circle the number of each section containing a purchase. Circle each section once, even for several items.",
              "Have the player hold the form at chest level. Include the face and the printed form number in the frame.",
              "Capture a sharp, readable slate. Check the image before proceeding.",
              "Take the regular portraits and put the form into the active team’s bucket."
            ]
          },
          {
            type: "note",
            tone: "info",
            title: "Remove glare from the paper",
            body: "Stay at portrait distance. Ask the player to tilt the paper slightly until the reflection clears. Zoom in on the captured image and retake it if the details are hard to read."
          }
        ]
      },
      {
        id: "team-photograph",
        title: "Team photograph",
        preview: "Slate the team envelope, remove it, and make the group portrait.",
        blocks: [
          {
            type: "steps",
            items: [
              "Photograph the team collection envelope before the team photograph.",
              "Remove the envelope and take the regular team photograph."
            ]
          },
          {
            type: "note",
            tone: "reminder",
            title: "When time is tight",
            body: "If you are running behind, the second envelope slate may be skipped."
          }
        ]
      },
      {
        id: "team-handoff",
        title: "Closing a team",
        preview: "Clear the bucket and check the envelope before a new team begins.",
        blocks: [
          {
            type: "steps",
            items: [
              "Check the team name, division and number against the opening slate.",
              "Flag late orders and missing slates for the lead. Transfer every form in the bucket to this team’s envelope.",
              "Confirm the bucket is empty. Keep the completed envelope separate from the next team’s materials."
            ]
          }
        ]
      },
      {
        id: "late-orders",
        title: "Late players and late orders",
        preview: "Mark the form, repeat the slate, and return it to the correct team.",
        blocks: [
          {
            type: "steps",
            items: [
              "Write LATE on the form.",
              "Circle the purchased sections and photograph the child holding the form.",
              "Place the form inside the correct team envelope."
            ]
          },
          {
            type: "note",
            tone: "warning",
            title: "A late order needs a new slate",
            body: "If a parent submits a separate or late order after portraits were taken, bring the child back and repeat the slate. A note can indicate that an earlier photo exists."
          }
        ]
      },
      {
        id: "missing-slate",
        title: "Missing slate / child already gone",
        preview: "Clearly mark the form and preserve enough information for the lab to match it.",
        blocks: [
          {
            type: "steps",
            items: [
              "Write NO SLATE TAKEN on the form.",
              "Put it inside the correct team envelope.",
              "Ensure contact information is available so the lab can match the order."
            ]
          }
        ]
      },
      {
        id: "league-paid",
        title: "League-paid packages",
        preview: "A basic league-paid package is exempt. Parent purchases still need a slate.",
        blocks: [
          {
            type: "paragraph",
            body: "For a league-guaranteed basic package, photograph the player normally without a form. For any parent purchase, take a slate with the player holding their form before the portraits."
          }
        ]
      },
      {
        id: "universal-extra",
        title: "Universal Extra envelopes",
        preview: "Use the replacement envelope when forms run out and keep it with the team.",
        blocks: [
          {
            type: "steps",
            items: [
              "Keep spare Universal Extra envelopes at every shoot.",
              "If forms run out, display a standard form for parents to review.",
              "Have the parent complete the replacement envelope.",
              "Circle the applicable product section numbers and photograph the child holding the envelope.",
              "Keep it with the correct team."
            ]
          },
          {
            type: "note",
            tone: "info",
            title: "Use the current price sheet",
            body: "Match purchased sections to this event’s order form. If an envelope uses different numbers, ask the lead to confirm the products before the player leaves."
          }
        ]
      },
      {
        id: "running-behind",
        title: "When running behind",
        preview: "Know which steps can flex—and the one that cannot.",
        blocks: [
          {
            type: "note",
            tone: "warning",
            title: "Protect the individual slate",
            body: "Skip circling product numbers if necessary and skip the optional team-photo envelope slate. Do not skip a readable individual order slate: the child must hold the form and their face must be visible."
          }
        ]
      }
    ]
  }
];
