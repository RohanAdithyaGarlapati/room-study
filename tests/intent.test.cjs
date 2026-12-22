// Run with Node. No dependencies, network, lead records, or training on test text.
const assert = require("node:assert/strict");
const { predict } = require("../assets/intent.js");
const checks = [
  ["", "unsure"],
  [null, "unsure"],
  ["My address is 211 Light Street, Tampa FL 33601", "unsure"],
  ["Eve Light, eve.light@example.net, 813 555 0129", "unsure"],
  ["Tampa · +1 (813) 555 0199 · shower@example.com", "unsure"],
  ["Need to refinance my mortgage", "unsure"],
  ["I'd like to renovate the bathroom", "unsure"],
  ["Lighting and storage", "unsure"],
  ["Towels and hard water", "unsure"],
  ["I want both a walk-in and a brighter room", "unsure"],
  ["I'm happy with the storage", "unsure"],
  ["No more clutter", "storage"],
  ["We need a second sink", "flow"],
  ["I'd prefer a walk-in shower", "shower"],
  ["I hate scrubbing grout", "care"],
  ["It is too dark", "light"]
];
for (const [text, expected] of checks) {
  const result = predict(text);
  assert.equal(result.label, expected, JSON.stringify({text, result}));
  assert.ok(result.suggestions.length <= 2 && Array.isArray(result.evidence));
  if (expected !== "unsure") assert.ok(result.suggestions.includes(expected));
}
assert.deepEqual(predict("Lighting and storage").suggestions.sort(), ["light", "storage"]);
assert.deepEqual(predict(checks[3][0]).evidence, []);
console.log(checks.length, "behavior cases passed");

// Development set used to refine the stopword list.
const challenge = {
  storage: [
    "Where can I put spare towels after laundry?",
    "The counter disappears beneath everyone's skincare.",
    "Need a home for all our toiletries.",
    "The kids leave their toothbrushes scattered everywhere.",
    "We ran out of drawer capacity last year."
  ],
  flow: [
    "The door whacks whoever is standing at the sink.",
    "Hard for my wife and me to get ready together.",
    "My partner cannot walk past me in the morning.",
    "I always have to back out to let him through.",
    "The tiny layout forces us to take turns."
  ],
  shower: [
    "Can the tub come out altogether?",
    "I have trouble climbing in to bathe.",
    "I prefer a walk-in with a small seat.",
    "I'd trade my bathtub for more standing space.",
    "A shower big enough to stretch my arms would be lovely."
  ],
  care: [
    "Tile grout takes ages to scrub.",
    "Soap scum sticks to our shower doors.",
    "We get mineral buildup on the tap.",
    "I'm tired of having to wipe all the little grooves.",
    "The chrome faucet has a white crust every morning."
  ],
  light: [
    "The room looks dark after sunset.",
    "The vanity light casts shadows on one cheek.",
    "My makeup turns out uneven because I can barely see.",
    "Can we bring sunshine into this windowless room?",
    "I'd love a brighter spot for shaving."
  ]
};
// Written after freezing the model. These are illustrative examples only.
const heldOut = {
  storage: [
    "Our vanity drawers won't shut because there is too much inside.",
    "All my bottles sit on the windowsill.",
    "I keep my backup supplies downstairs.",
    "My son wants a shelf for his shampoo."
  ],
  flow: [
    "Whenever we brush our teeth at once we bump shoulders.",
    "The narrow gap by the toilet is impossible to navigate.",
    "I can't get to the towels if she's at the basin.",
    "We'd love to have our own separate sinks."
  ],
  shower: [
    "We want that bulky tub gone.",
    "I'd prefer an enclosure where I can roll right in.",
    "Can I swap the bath for a big walk-in?",
    "A low curb means less climbing for me."
  ],
  care: [
    "Our tile lines go gray a day after I scrub them.",
    "I keep seeing hard-water residue on the taps.",
    "Cleaning around the sink drives me crazy.",
    "Dust settles in every crevice."
  ],
  light: [
    "The mirror needs some additional lighting around it.",
    "The glare reflects right in my eyes.",
    "It looks like a cave even with the lights on.",
    "This bathroom gets almost no daylight at all."
  ]
};
function evaluate(name, group) {
  let right = 0, total = 0, unsure = 0;
  for (const [expected, examples] of Object.entries(group)) {
    for (const text of examples) {
      const {label} = predict(text);
      total++;
      if (label === expected) right++;
      else {
        if (label === "unsure") unsure++;
        console.log(JSON.stringify({expected, label, text}));
      }
    }
  }
  console.log({name, right, total, unsure, incorrect:total-right-unsure});
}
evaluate("Development", challenge);
evaluate("Held-out", heldOut);
