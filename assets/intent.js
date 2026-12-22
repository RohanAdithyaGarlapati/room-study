/* Room Study · small, local, example-based intent classifier.
   Trains once when loaded. A suggestion is always subject to homeowner confirmation. */
(function (root) {
  "use strict";

  const samples = {
    storage: [
      "Nowhere to stash our towels",
      "Soap and bottles crowd the countertop",
      "I need more cabinet space",
      "My makeup has taken over the counter",
      "I have no place to put my hair dryer",
      "We need storage under the vanity",
      "Drawers are stuffed with toiletries",
      "Clutter makes it messy",
      "We keep our linens in another room",
      "My skincare products pile up on the sink",
      "No shelves for the shampoo and conditioner",
      "I want somewhere to hide our stuff",
      "I'd like to organize all these jars and brushes",
      "Every surface is covered in things",
      "There isn't enough room in the closet",
      "Baskets and bins take up the floor",
      "I need a spot for extra toilet paper",
      "There's no medicine cabinet"
    ],
    flow: [
      "We bump into each other every morning",
      "Two people can't get ready at the same time",
      "The door hits my knees when I'm at the toilet",
      "We have to squeeze past each other",
      "This layout is too tight",
      "Walking between the vanity and the wall is a struggle",
      "We take turns using our one sink",
      "I wish we had a double vanity",
      "The room feels cramped",
      "My partner and I fight for elbow room",
      "The door swing blocks the walkway",
      "Hard to move around in such a small space",
      "We're always in each other's way",
      "The traffic flow is awkward",
      "We share the bathroom and end up waiting",
      "A narrow aisle makes it hard to pass",
      "My husband and I collide at the sink",
      "We need separate sinks for busy mornings"
    ],
    shower: [
      "I'd like a walk in shower instead",
      "We never use the bathtub",
      "I want to ditch the tub",
      "Stepping over the high side to shower is a pain",
      "A curbless entry would help",
      "I wish I had a bigger shower",
      "Replace our bath with a glass enclosure",
      "Climbing over the tub edge is getting hard",
      "A low threshold for getting in and out",
      "I need a shower bench",
      "We'd prefer a frameless shower",
      "I want a step free shower",
      "I'd get rid of this old soaking tub",
      "More space to turn in the shower stall",
      "No more shower curtain please",
      "The bathtub is wasted space",
      "I'd like a level shower floor",
      "I want a tub to shower conversion"
    ],
    care: [
      "The grout is a nightmare to clean",
      "Hard water leaves marks on everything",
      "Forever scrubbing tile lines",
      "I want low maintenance finishes",
      "Glass spots come back every day",
      "Soap scum builds up in the corners",
      "My tiles are stained",
      "Too many seams to wipe down",
      "The shower gets dirty so fast",
      "I hate cleaning the bathroom",
      "Water stains stick to our fixtures",
      "There's mildew in the grout again",
      "We keep fighting mold in the corners",
      "I spend too much time on upkeep",
      "The floor is impossible to mop",
      "We need easy care surfaces",
      "Chalky mineral deposits on the glass",
      "I can't get rid of the limescale"
    ],
    light: [
      "I can't see well enough to shave",
      "It's too dark in here",
      "The mirror lighting is harsh",
      "Shadows across my face when I do my makeup",
      "I'd like brighter lights over the vanity",
      "We need more daylight",
      "There are no windows",
      "I'd like better task lighting",
      "The glare makes me squint",
      "Dim bulbs make it hard to see",
      "Turn up the lights",
      "I'd rather have soft light at night",
      "This fixture is blinding first thing in the morning",
      "It's gloomy even at noon",
      "We miss natural sunlight",
      "I'd like a backlit mirror",
      "Can we add sconces next to the mirror",
      "Better lighting please"
    ]
  };

  const labels = Object.keys(samples);
  const stop = new Set(("a an the for of my i our me it its you your need want we would us at like wish " +
    "and or is be was are but if have has had to more less really this that when as about was thing " +
    "could with until here too very in by every on can cant not no never again getting get much way " +
    "time room bathroom bath keep over there enough so often also always even day home house please " +
    "new old make all up needs nothing feels which favorite prefer first main problem issue pain " +
    "better hard easy low using someone right help big space do does dont try change bad everything " +
    "sink vanity floor glass wall small place such other under after corner side look these than out " +
    "another every extra getting take many same put fast day fighting busy back spot cover lighted " +
    "everything more wrong high yellow struggle next taken stuck painful thought its im id wed hes " +
    "into that come leave one then yet enough use use getting too is from doesnt havent been both").split(" "));
  // Keep negation in the original text for the separate ambiguity check.
  const forms = {
    bathtubs:"tub", bathtub:"tub", cabinets:"cabinet", cabinetry:"cabinet", counters:"counter",
    countertops:"counter", countertop:"counter", brighter:"bright", brightness:"bright",
    lighting:"light", lit:"light", darker:"dark", dimmer:"dim", cleaning:"clean",
    scrubbing:"scrub", stained:"stain", shelves:"shelf", crowded:"crowd",
    cluttered:"clutter", cramped:"cramp", squeezing:"squeeze", bumping:"bump",
    sharing:"share", stepping:"step", climbing:"climb", shaving:"shave",
    organized:"organize", organizing:"organize", cupboard:"cabinet", cupboards:"cabinet"
  };
  function normalize(s) {
    if (Object.hasOwn(forms, s)) return forms[s];
    return s.length > 4 && /[^s]s$/.test(s) ? s.slice(0,-1) : s;
  }
  function words(text) {
    return (text.match(/[a-z]{2,}/g) || []).map(normalize).filter(t => !stop.has(t));
  }
  function features(terms) {
    const keys = new Set(terms);
    for (let i=1; i<terms.length; i++) keys.add(terms[i-1] + " " + terms[i]);
    return Array.from(keys);
  }
  function prepare(text) {
    return text.toLowerCase().replace(/[’']/g,"")
      .replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+/g," ")
      .replace(/\b\d+\s+(?:[a-z]+\s+){1,4}(?:st|street|way|lane|ln|rd|road|blvd|ave|avenue|dr|drive|court|ct|place|pl)\b/g," ")
      .replace(/\bwalk[- ]?in\b/g,"walkin").replace(/\bhard[- ]water\b/g,"hardwater")
      .replace(/\b(?:another|second|two|dual|his and hers) sinks?\b/g, "double sink");
  }

  // Binary term frequency, smoothed inverse document frequency and unit vectors.
  const docs = [];
  const df = new Map();
  for (const label of labels) {
    for (const line of samples[label]) {
      const keys = features(words(prepare(line)));
      docs.push({label, keys});
      for (const key of keys) df.set(key, (df.get(key) || 0) + 1);
    }
  }
  function vector(keys) {
    const weights = new Map();
    let norm = 0;
    for (const key of keys) {
      if (!df.has(key)) continue;
      const weight = 1 + Math.log((docs.length + 1) / (df.get(key) + 1));
      weights.set(key, weight);
      norm += weight * weight;
    }
    for (const [k,v] of weights) weights.set(k, v / Math.sqrt(norm));
    return weights;
  }
  for (const doc of docs) doc.vector = vector(doc.keys);

  function classify(raw) {
    const unknown = {label:"unsure", suggestions:[], evidence:[]};
    const terms = words(raw);
    const query = vector(features(terms));
    if (!query.size) return unknown;
    const hits = new Map(labels.map(label => [label, []]));
    for (const doc of docs) {
      let cosine = 0;
      for (const [term, weight] of doc.vector) cosine += weight * (query.get(term) || 0);
      if (cosine > 0) hits.get(doc.label).push({cosine, keys:doc.keys});
    }
    const rank = labels.map(label => {
      const best = hits.get(label).sort((a,b) => b.cosine-a.cosine).slice(0,3);
      const score = best.reduce((v,hit,i) => v + hit.cosine * [1,.45,.25][i], 0);
      return {label, score, keys:new Set(best.flatMap(x => x.keys))};
    }).sort((a,b) => b.score-a.score);
    const [top, next] = rank;
    if (top.score < .32) return unknown;
    const possible = [top];
    if (next.score >= .3 && next.score >= top.score * .53) possible.push(next);
    const evidence = [...new Set(terms.filter(x => possible.some(p => p.keys.has(x))))].slice(0,6)
      .map(s => ({hardwater:"hard water",walkin:"walk-in"})[s] || s);
    return {label:possible.length === 2 ? "unsure" : top.label,
            suggestions:possible.map(x => x.label), evidence};
  }
  function predict(text) {
    const unknown = {label:"unsure", suggestions:[], evidence:[]};
    if (typeof text !== "string" || !text.trim()) return unknown;
    const clipped = text.slice(0,1500);
    // Drop common contact-only lines. This does not attempt general PII removal.
    const contact = /@|\d[\d ().+-]{6,}\d/.test(clipped);
    const raw = prepare(clipped).replace(/\b(?:my name is|contact|name:) [a-z]+(?: [a-z]+)?\b/g, "");
    if (contact && words(raw).length < 4) return unknown;
    if (/\b(?:dont (?:need|want)|no need|isnt (?:a|the|my) (?:problem|issue)|happy with|fine with|is fine|is perfect|keep the tub|not interested|nothing wrong)\b/.test(raw)) return unknown;
    const result = classify(raw);
    const parts = raw.split(/\b(?:and|also|plus|or|but)\b|[.,;?!&]/).filter(s=>s.trim()).slice(0,6);
    if (parts.length < 2) return result;
    const alternatives = parts.map(classify).filter(x=>x.label !== "unsure");
    const suggestions = [...new Set(alternatives.map(x=>x.label))].slice(0,2);
    if (suggestions.length < 2) return result;
    const evidence = [...new Set(alternatives.filter(x=>suggestions.includes(x.label)).flatMap(x=>x.evidence))].slice(0,6);
    return {label:"unsure", suggestions, evidence};
  }
  const api = Object.freeze({predict});
  root.BathIntent = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window === "object" ? window : globalThis);
