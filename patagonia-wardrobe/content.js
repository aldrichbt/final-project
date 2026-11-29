/* Report text and diagrams.
   Text style: ASD-STE100 (Simplified Technical English).
   Rules in use: maximum 20 words in a sentence, maximum 6 sentences in a paragraph,
   one idea in a sentence, active voice, simple tenses, one word for one meaning.
   Edit the words here. The page code is in app.js. */
(function () {
'use strict';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const STEPS = {
  1: 'Choose a case',
  2: 'Introduce the case',
  3: 'Analyze the consumer psychology',
  4: 'Connect the case to your experience',
  5: 'Evaluate and reflect'
};
/* The brief text below is the wording of the teacher. Do not change it. */
const B3 = 'Use concepts from this course to explain why consumers behave this way. Apply at least 2–3 course concepts.';

/* ================= links to the real sources (each page was opened and read) ================= */
const AD_URL = 'https://www.patagonia.com/blog/wp-content/uploads/2016/07/nyt_11-25-11.pdf';
const STORY_URL = 'https://www.patagonia.com.au/blogs/stories/dont-buy-this-jacket';
const OUTSIDE_URL = 'https://www.outsideonline.com/outdoor-gear/gear-news/not-buyin-it/?scope=anon';
const HYPE_URL = 'https://hypebeast.com/2011/11/patagonia-black-friday-don%E2%80%99t-buy-this-jacket-advertisement';
const LAT_URL = 'https://vindyarchives.com/news/2012/may/30/retailer-patagonia-puts-emphasis-on-envi';
const EC_URL = 'https://environment.ec.europa.eu/news/ban-destruction-unsold-clothes-and-shoes-enters-application-2026-07-17_en';
const IMD_URL = 'https://www.imd.org/research-knowledge/sustainability/case-studies/patagonia-s-sustainability-strategy-don-t-buy-our-products/';
const WIKI_URL = 'https://en.wikipedia.org/wiki/Patagonia,_Inc.';
const a = (text, url) => `<a class="src" href="${url}" target="_blank" rel="noopener">${text}</a>`;

/* All sources are together at the end: the last page, the end of the full report and the last slide. */
const SOURCES = {
  read: [
    'Patagonia, “Don’t Buy This Jacket” ad, <em>The New York Times</em>, 25 November 2011 (' + a('PDF', AD_URL) + ').',
    'Patagonia, “Don’t Buy This Jacket, Black Friday and the New York Times” (' + a('story page', STORY_URL) + ').',
    'Outside, “Should You Buy Patagonia’s Black Friday Ad?”, 22 December 2011 (' + a('article', OUTSIDE_URL) + '). I used it for the pledge numbers, the 2011 sales forecast and the comment about reverse psychology.',
    'Hypebeast, “Patagonia Black Friday ‘Don’t Buy This Jacket’ Advertisement”, 28 November 2011 (' + a('article', HYPE_URL) + ').',
    'Los Angeles Times, 30 May 2012, copy in The Vindicator (' + a('copy', LAT_URL) + '). I used it for sales in the 12 months to April 2012.',
    'European Commission, “Ban on destruction of unsold clothes and shoes enters into application”, 17 July 2026 (' + a('news page', EC_URL) + '). I used it for the EU ban and the estimate in piece 2D.',
    'IMD case summary, “Patagonia’s sustainability strategy: Don’t buy our products”, December 2015 (' + a('summary', IMD_URL) + '). It says that sales rose about 30% in the 9 months after the ad.',
    'Wikipedia, “Patagonia, Inc.” (' + a('page', WIKI_URL) + '), for the start date of the company (9 May 1973) and the founder (Yvon Chouinard).'
  ],
  academic: [
    'Aaker, J. L. (1997). Dimensions of brand personality. <em>Journal of Marketing Research, 34</em>(3), 347–356.',
    'Petty, R. E., &amp; Cacioppo, J. T. (1986). The elaboration likelihood model of persuasion. <em>Advances in Experimental Social Psychology, 19</em>, 123–205.'
  ],
  trademark: 'The Patagonia wordmark is a registered trademark of Patagonia, Inc. This project shows it only to identify the brand. The wordmark comes from the 2011 ad. The drawings of jackets and shirts are generic. They are not official Patagonia products or images. This project has no link with Patagonia.'
};

/* ================= page builders ================= */
const cards = (items, cls) => `<div class="cards ${cls || 'c' + items.length}">${items.map(([h, t]) => `<article class="pt" data-r><h4>${h}</h4><p>${t}</p></article>`).join('')}</div>`;
const facts = rows => `<dl class="facts f${rows.length}" data-r>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const callout = (label, text) => `<aside class="callout" data-r><b>${label}</b><p>${text}</p></aside>`;
const note = t => `<aside class="note" data-r><b>Note</b><p>${t}</p></aside>`;
const stats = rows => `<div class="stats" data-r>${rows.map(([n, t]) => `<div><b>${n}</b><p>${t}</p></div>`).join('')}</div>`;
const pages = () => '<div class="pages" data-r aria-hidden="true">' +
  '<figure class="pg crowd"><div class="pg-in">' + ['SALE', '50% OFF', 'BUY NOW', 'DEAL', '70% OFF', 'HURRY', 'SAVE', '3 FOR 2', 'LAST DAY'].map(t => '<i>' + t + '</i>').join('') + '</div><figcaption>A usual sale page</figcaption></figure>' +
  '<span class="vs">vs</span>' +
  '<figure class="pg calm"><div class="pg-in"><b>Don’t Buy This Jacket</b><span class="ph"></span><u></u><u></u></div><figcaption>The Patagonia page</figcaption></figure>' +
  '<p class="pg-note">Illustration. These are not real ads.</p></div>';
const split = (l, r) => `<div class="split"><div class="col">${l}</div><div class="col">${r}</div></div>`;

/* Figure: an interactive diagram. Each node is a button. A click shows the detail of that node.
   o.type: chain | row | lanes | tri | rings | loop | stairs
   In the report (stat = true) the same figure is a plain numbered list. */
function figStatic(o) {
  const lab = nd => nd.k + (o.lanes ? ' (' + o.lanes[nd.lane].t + ')' : '') + (nd.s ? ' (' + nd.s + ')' : '') + (nd.chip ? ' (' + nd.chip + ')' : '');
  return `<figure class="fig"><figcaption><b>Figure ${o.id.toUpperCase()}.</b> ${o.title}</figcaption><ol>` +
    o.nodes.map(nd => `<li><b>${lab(nd)}.</b> ${nd.d}</li>`).join('') + `</ol>${o.after || ''}${o.under || ''}</figure>`;
}
/* Same figure, with every detail on the page at once (o.all). The reader does not click. */
function figAll(o) {
  const n = o.nodes.length, label = 'Figure ' + o.id.toUpperCase();
  const node = (nd, i) => `<div class="dn flat${nd.hot ? ' hot' : ''}" style="--k:${i}"><span class="dn-n">${i + 1}</span><span class="dn-k">${nd.k}</span>${nd.s ? `<span class="dn-s">${nd.s}</span>` : ''}</div>`;
  const text = (nd, i, num) => `<div class="dd on" style="--k:${i}"><b>${num ? i + 1 + ' · ' : ''}${nd.t || nd.k}</b><p>${nd.d}</p></div>`;
  const list = () => `<div class="dlist">${o.nodes.map((nd, i) => text(nd, i, true)).join('')}</div>`;
  let body, side = false;
  if (o.type === 'rings') {          // rings on the left, all texts on the right
    side = true;
    body = `<div class="fbody"><div class="rings">${o.nodes.map((nd, i) => [nd, i]).reverse().map(([nd, i]) => `<div class="ring r${n - 1 - i}"><span>${i + 1} · ${nd.k}</span></div>`).join('')}</div></div>` +
      `<div class="fside">${list()}${o.after || ''}</div>`;
  } else if (o.type === 'loop') {    // loop on the left, all texts on the right
    side = true;
    body = `<div class="fbody"><div class="dnodes loop" style="--n:${n}">${o.nodes.map((nd, i) => node(nd, i)).join('')}</div>${o.under || ''}</div>` +
      `<div class="fside">${list()}${o.after || ''}</div>`;
  } else if (o.type === 'row') {     // one column for each box, with its text below
    body = `<div class="colsfig" style="--n:${n}">${o.nodes.map((nd, i) => `<div class="col-i">${node(nd, i)}${text(nd, i, false)}</div>`).join('')}</div>${o.after || ''}`;
  } else {                           // chain: boxes from top to bottom, each text on the right
    body = `<div class="rowsfig">${o.nodes.map((nd, i) => `<div class="row-i">${node(nd, i)}${text(nd, i, false)}</div>`).join('')}</div>${o.after || ''}`;
  }
  return `<figure class="dgm all t-${o.type}${side ? ' side' : ''}${o.big ? ' big' : ''}" data-r role="group" aria-label="${label}. ${esc(o.title.replace(/<[^>]+>/g, ''))}">` +
    `<figcaption><span><b>${label}</b>${o.title}</span></figcaption>${body}</figure>`;
}
function fig(o, stat) {
  if (stat) return figStatic(o);
  if (o.all) return figAll(o);
  const idx = o.start || 0, n = o.nodes.length;
  const btn = (nd, i, cls) => `<button type="button" class="dn ${cls || ''}${nd.hot ? ' hot' : ''}" data-i="${i}" aria-pressed="${i === idx}" style="--k:${i}${nd.h ? ';--h:' + nd.h : ''}">` +
    `<span class="dn-n">${i + 1}</span><span class="dn-k">${nd.k}</span>${nd.s ? `<span class="dn-s">${nd.s}</span>` : ''}` +
    `${nd.chip ? `<span class="lvl ${nd.chip.toLowerCase()}">${nd.chip}</span>` : ''}</button>`;
  let body;
  if (o.type === 'lanes') {
    body = `<div class="lanes">${o.lanes.map((ln, li) => {
      const mine = o.nodes.map((nd, i) => [nd, i]).filter(([nd]) => nd.lane === li);
      return `<div class="lane${ln.neutral ? ' neutral' : ''}"><span class="lane-t">${ln.t}</span><div class="dnodes chain" style="--n:${mine.length}">${mine.map(([nd, i]) => btn(nd, i)).join('')}</div></div>`;
    }).join('')}</div>`;
  } else if (o.type === 'tri') {
    body = `<div class="tri"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,14 15,80 85,80"/><line x1="50" y1="14" x2="50" y2="52"/><line x1="15" y1="80" x2="50" y2="52"/><line x1="85" y1="80" x2="50" y2="52"/></svg>` +
      o.nodes.map((nd, i) => btn(nd, i, 't' + i)).join('') + `<span class="hub">${o.hub}</span></div>`;
  } else if (o.type === 'rings') {
    body = `<div class="rings">${o.nodes.map((nd, i) => [nd, i]).reverse().map(([nd, i]) =>
      `<button type="button" class="ring r${n - 1 - i}" data-i="${i}" aria-pressed="${i === idx}"><span>${nd.k}</span></button>`).join('')}</div>`;
  } else {
    body = `<div class="dnodes ${o.type}" style="--n:${n}">${o.nodes.map((nd, i) => btn(nd, i)).join('')}</div>`;
  }
  const label = 'Figure ' + o.id.toUpperCase();
  return `<figure class="dgm t-${o.type}${o.side ? ' side' : ''}${o.big ? ' big' : ''}" data-r role="group" aria-label="${label}. ${esc(o.title.replace(/<[^>]+>/g, ''))}">` +
    `<figcaption><span><b>${label}</b>${o.title}</span><span class="fc-r">${o.play ? '<button type="button" class="play">▶ Play</button>' : ''}<span class="fhint">${o.hint || 'Click a box to read more.'}</span></span></figcaption>` +
    `<div class="fbody">${body}</div>` +
    `<div class="fside"><div class="dd-wrap" aria-live="polite">${o.nodes.map((nd, i) => `<div class="dd${i === idx ? ' on' : ''}" data-for="${i}"><b>${nd.t || nd.k}</b><p>${nd.d}</p></div>`).join('')}</div>${o.after || ''}</div></figure>`;
}

/* ================= own experience (from the writer) ================= */
const STAGES = [
  { k: 'Need', tag: 'Motivation', x: 'The handle of my bag broke. I needed a handle that works.' },
  { k: 'Search', tag: 'Attention', x: 'I thought about a new bag. I saw new bags on sale.' },
  { k: 'Compare', tag: 'Attitude', x: 'My bag was still good. I like this bag. I wanted to save money.' },
  { k: 'Choose', tag: 'Family influence', x: 'I chose a repair. I asked my mom to sew the handle.' },
  { k: 'After', tag: 'Result', x: 'The sewn handle works. I still use the bag.' }
];
const LINK_TEXT = 'The Patagonia ad asked consumers to buy less and to repair. My choice shows that this is possible, even during sales.';
const defaultStory = () => STAGES.map(s => s.x).concat(LINK_TEXT);
/* The story is fixed text: the page always shows this wording. */
function storyFig(stat) {
  const st = defaultStory();
  if (stat) {
    return `<figure class="fig"><figcaption><b>Figure 4.</b> My decision path</figcaption><ol>` +
      STAGES.map((s, i) => `<li><b>${s.k} (${s.tag}).</b> ${esc(st[i])}</li>`).join('') + `</ol><p><b>Link to the case.</b> ${esc(st[5])}</p></figure>`;
  }
  return `<figure class="dgm story" data-r role="group" aria-label="Figure 4. My decision path">` +
    `<figcaption><span><b>Figure 4</b>My decision path</span></figcaption>` +
    `<div class="dnodes chain edit" style="--n:5">${STAGES.map((s, i) => `<div class="dn sd" style="--k:${i}"><span class="dn-n">${i + 1}</span><span class="dn-k">${s.k}</span><span class="tagc">${s.tag}</span><p class="ed">${esc(st[i])}</p></div>`).join('')}</div>` +
    `<div class="story-row"><div class="sd link"><b>Link to the case</b><p class="ed">${esc(st[5])}</p></div></div></figure>`;
}

/* ================= the 12 pieces (one for each part of the brief) ================= */
const PIECES = [
  { id: '1', step: 1, tip: '1 · Choose the case', color: '#d2552b',
    g: { kind: 'jacket', body: '#d2552b', trim: '#2b2826', pocket: '#b4431f', tex: 'fleece' },
    brief: 'Select one real case, news story, advertisement, social media trend, or business report related to consumer psychology or consumer behavior.',
    title: 'The Patagonia ad “Don’t Buy This Jacket”',
    lead: 'This is a real ad from Black Friday 2011. Patagonia told consumers not to buy one of its best sellers.',
    body: s => facts([
        ['Type', 'Print ad, a full page'],
        ['Brand', 'Patagonia (outdoor clothing)'],
        ['Where', 'The New York Times'],
        ['Product', 'R2 fleece jacket']
      ]) +
      fig({ id: '1', title: 'Timeline of the case', type: 'chain', play: true, start: 1, nodes: [
        { k: 'Pledge starts', s: 'September 2011', t: 'September 2011', d: 'Patagonia launched the Common Threads Initiative. The initiative asked consumers to take a pledge.' },
        { k: 'The ad appears', s: '25 November 2011', t: 'Black Friday 2011', d: 'The ad filled one page of The New York Times. The headline said “Don’t Buy This Jacket”.' },
        { k: 'Pledges rise', s: 'Week after the ad', t: 'The week after the ad', d: 'Outside reported 13,000 new pledges in the week after the ad. Before the ad, about 8,000 consumers took the pledge.' },
        { k: 'Sales rise', s: 'April 2012', t: 'The 12 months to April 2012', d: 'Sales were about 540 million US dollars. The Los Angeles Times reported a rise of more than 30 percent. The ad is not the only possible cause.' }
      ] }, s)
  },
  { id: '2a', step: 2, tip: '2a · What happened?', color: '#25557f',
    g: { kind: 'jacket', body: '#25557f', trim: '#16283a', pocket: '#1c4568', tex: 'puffer' },
    brief: 'Briefly explain: What happened?',
    title: 'A Black Friday ad that asked consumers to buy less',
    lead: 'On Black Friday 2011, Patagonia published a full-page ad in The New York Times. The headline said “Don’t Buy This Jacket”.',
    body: s => stats([
        ['135 liters', 'of water to make the jacket. This meets the daily needs of 45 people.'],
        ['Nearly 20 pounds', 'of carbon dioxide on the way to the warehouse. This is 24 times the weight of the jacket.'],
        ['2/3 of its weight', 'is the waste that the jacket made on the way to the warehouse.']
      ]) +
      fig({ id: '2a', title: 'How the ad works', type: 'chain', play: true, nodes: [
        { k: 'Headline', t: 'The headline and the photo', d: 'The headline says “Don’t Buy This Jacket”. A large photo shows the R2 fleece jacket. The ad calls the jacket one of the best sellers.' },
        { k: 'Facts', t: 'The cost of the jacket', d: 'The ad lists what the jacket costs the planet: water, carbon dioxide and waste. The three boxes above show the numbers.' },
        { k: 'Request', t: 'The request to readers', d: 'The ad asks readers to buy less and to think before they spend money. Patagonia promises gear that lasts, help to repair it and a way to recycle old gear.' },
        { k: 'Pledge', t: 'The pledge', d: 'The ad promotes the Common Threads Initiative. Patagonia launched the initiative in September 2011. The pledge has 5 parts: reduce, repair, reuse, recycle and reimagine. Later, Patagonia expanded repair and reuse with Worn Wear.' }
      ] }, s)
  },
  { id: '2b', step: 2, tip: '2b · Who are the consumers?', color: '#cf4332',
    g: { kind: 'jacket', body: '#eee5cf', trim: '#2f6290', pocket: '#2f6290', accent: '#cf4332', tex: 'fleece' },
    brief: 'Briefly explain: Who are the consumers involved?',
    title: 'Three groups of consumers saw the ad',
    lead: 'The ad spoke first to consumers who care about quality and the environment. Many other readers of the newspaper saw it.',
    body: s => fig({ id: '2b', all: true, big: true, title: 'Who saw the ad', type: 'rings', nodes: [
        { k: 'Core customers', t: 'Core customers', d: 'Climbers, hikers, skiers and other outdoor fans. They buy technical gear and pay high prices for quality.' },
        { k: 'Shared values', t: 'Shoppers with shared values', d: 'Consumers who care about the environment. They want brands that share their values.' },
        { k: 'Wider audience', t: 'The wider audience', d: 'Readers of The New York Times and Black Friday shoppers. Many of them already planned to spend money.' }
      ], after: note('The three groups saw the same ad but reacted in different ways. For this reason, the analysis looks at attitudes and identity. The groups are my own analysis. The ad does not name them.') }, s)
  },
  { id: '2c', step: 2, tip: '2c · Product, brand & behavior', color: '#2f6b4f',
    g: { kind: 'jacket', body: '#2f6b4f', trim: '#1b3a2c', pocket: '#265842', tex: 'fleece', hood: true },
    brief: 'Briefly explain: What product, service, brand, or consumer behavior is involved?',
    title: 'A brand, a product and a behavior',
    lead: 'This case has three parts: a brand, a product and a consumer behavior.',
    body: s => fig({ id: '2c', all: true, title: 'Brand, product and behavior', type: 'chain', nodes: [
        { k: 'Brand', s: 'Who sells', t: 'The brand: Patagonia', d: 'Patagonia sells premium outdoor clothing. Yvon Chouinard founded the company in 1973. Patagonia builds its brand image on care for the environment.' },
        { k: 'Product', s: 'What the ad shows', t: 'The product: R2 fleece jacket', d: 'The ad calls the R2 fleece jacket one of the best sellers. The ad says that the jacket is 60% recycled polyester.' },
        { k: 'Behavior', s: 'What the ad asks for', t: 'The behavior: mindful consumption', d: 'Consumers buy fewer and better things. They repair and reuse them. They do not buy on impulse during a sale.' }
      ] }, s) +
      note('A consumer behavior is what a consumer does to choose, buy and use things. In this case, the behavior is a choice not to buy.')
  },
  { id: '2d', step: 2, tip: '2d · Why this case?', color: '#e3a91f',
    g: { kind: 'jacket', body: '#e3a91f', trim: '#1f4e6d', pocket: '#c78f12', accent: '#27658c', tex: 'smooth' },
    brief: 'Briefly explain: Why did you choose this case?',
    title: 'This ad does the opposite of most ads',
    lead: 'Most ads try to raise sales. A brand that asks consumers not to buy is rare and easy to remember.',
    body: s => split(
      cards([
        ['It is a surprise', 'The surprise makes the psychology easy to see. You can see why readers stop and think.'],
        ['It links many concepts', 'Attention, attitudes, emotions and identity all appear in one short ad.'],
        ['It matters today', 'Since 19 July 2026, large EU companies must not destroy unsold clothes or shoes, with few exceptions. The European Environment Agency estimates that Europe destroys 4 to 9% of textile products before use. So a message to buy less still matters.']
      ], 'c1'),
      fig({ id: '2d', title: 'Two ads, two goals', type: 'lanes', hint: 'Click a box.', lanes: [{ t: 'A usual Black Friday ad', neutral: true }, { t: 'This Patagonia ad' }], nodes: [
        { lane: 0, k: 'Discount', d: 'Big discounts attract attention.' },
        { lane: 0, k: 'Urgency', d: 'A short deal pushes consumers to decide fast.' },
        { lane: 0, k: 'Buy more', d: 'The goal is more sales today.' },
        { lane: 1, k: 'Facts', d: 'The ad lists what one jacket costs the planet.' },
        { lane: 1, k: 'Reflection', d: 'The ad asks readers to think before they buy.' },
        { lane: 1, k: 'Buy less', d: 'The goal is trust over many years.' }
      ] }, s))
  },
  { id: '3a', step: 3, tip: '3a · Perception & attention', color: '#3d8c88',
    g: { kind: 'jacket', body: '#3d8c88', trim: '#143f3d', tex: 'puffer', vest: true },
    brief: B3,
    title: 'Perception and attention: the ad was different',
    lead: 'Consumers cannot notice all messages, so they filter them. On Black Friday, most ads look alike.',
    body: s => fig({ id: '3a', big: true, title: 'From the ad to the brand image', type: 'chain', play: true, after: s ? '' : pages(), nodes: [
        { k: 'Exposure', t: 'Exposure', d: 'Readers see a full page in The New York Times. On Black Friday, they see many sale ads on other pages.' },
        { k: 'Attention', t: 'Selective attention · novelty · contrast', d: 'Consumers ignore repeated sale messages. The headline says the opposite of the usual message, so it is new. The plain page has one photo, so it differs from crowded sale pages.' },
        { k: 'Interpretation', t: 'Elaboration (deeper thought)', d: 'Readers ask why Patagonia says this. They read the facts and think more about the brand. Petty and Cacioppo (1986) call this elaboration.' },
        { k: 'Brand image', t: 'Brand perception', d: 'Consumers see Patagonia as honest and different from other brands. This builds a clear brand image.' }
      ] }, s) +
      note('Key terms: selective attention, novelty, contrast, elaboration, perceptual positioning.')
  },
  { id: '3b', step: 3, tip: '3b · Attitudes & emotions', color: '#6aa6d6',
    g: { kind: 'jacket', body: '#6aa6d6', trim: '#27455f', pocket: '#5890c0', tex: 'puffer' },
    brief: B3,
    title: 'Attitudes and emotions: honesty built trust',
    lead: 'An attitude has three parts: belief, emotion and intention. The ad affected all three parts.',
    body: s => fig({ id: '3b', big: true, title: 'The three parts of an attitude', type: 'tri', side: true, hub: 'Attitude to<br>Patagonia', hint: 'Click a corner to read more.', nodes: [
        { k: 'Belief', s: 'What consumers know', t: 'Belief (cognition)', d: 'The facts about water, carbon and waste gave reasons to believe two things. Patagonia cares about the environment. Patagonia makes durable products.' },
        { k: 'Emotion', s: 'What consumers feel', t: 'Emotion (affect)', d: 'The brand seemed honest, so consumers felt admiration and trust. Consumers who worry about overconsumption felt less guilty.' },
        { k: 'Intention', s: 'What consumers plan', t: 'Intention (behavior)', d: 'Consumers who trust the brand are more likely to stay loyal. They stay loyal even at higher prices.' }
      ], after: callout('Reason', 'A company that risks its own sales sends a costly signal. Consumers see the message as sincere, not as an empty ad.') }, s)
  },
  { id: '3c', step: 3, tip: '3c · Personality & lifestyle', color: '#8c2f3b',
    g: { kind: 'jacket', body: '#8c2f3b', trim: '#2b1317', pocket: '#732431', accent: '#e2b64a', tex: 'fleece' },
    brief: B3,
    title: 'Personality and lifestyle: self and brand',
    lead: 'Consumers often choose brands that match how they see themselves. Patagonia customers see themselves as outdoorsy and responsible.',
    body: s => fig({ id: '3c', all: true, title: 'Five dimensions of brand personality (Aaker, 1997)', type: 'row', nodes: [
        { k: 'Sincerity', s: 'Fits most', hot: true, t: 'Sincerity', d: 'Traits: down-to-earth, honest, wholesome, cheerful. The ad has an honest and plain voice. The ad made this side stronger.' },
        { k: 'Excitement', s: 'Fits less', t: 'Excitement', d: 'Traits: daring, spirited, imaginative, up-to-date. I see no strong link with this ad.' },
        { k: 'Competence', s: 'Fits less', t: 'Competence', d: 'Traits: reliable, intelligent, successful. Durable gear gives a small link. The ad does not focus on this trait.' },
        { k: 'Sophistication', s: 'Fits less', t: 'Sophistication', d: 'Traits: upper class, charming. I see no strong link with this ad.' },
        { k: 'Ruggedness', s: 'Fits most', hot: true, t: 'Ruggedness', d: 'Traits: outdoorsy, tough. Patagonia sells gear for climbers, hikers and skiers.' }
      ], after: note('The marks “Fits most” and “Fits less” are my judgment. They are not survey data.') }, s) +
      cards([
        ['Lifestyle fit', 'The group hikes and climbs (activities), likes nature (interests) and doubts consumerism (opinions).'],
        ['Self-concept', 'One durable jacket instead of many cheap ones allows consumers to feel responsible.']
      ])
  },
  { id: '4', step: 4, tip: '4 · My own experience', color: '#6c7b3c',
    g: { kind: 'jacket', body: '#6c7b3c', trim: '#2a3217', pocket: '#59672f', accent: '#d9742b', tex: 'smooth', hood: true },
    brief: 'Have you experienced or observed similar consumer behavior? Explain how your own experience helps you understand the case.',
    title: 'My own experience: repair, not a new bag',
    lead: 'I made a similar choice. It helps me understand why this message can work.',
    body: s => storyFig(s)
  },
  { id: '5a', step: 5, tip: '5a · What I learned', color: '#3f7a54',
    g: { kind: 'tee', body: '#3f7a54', trim: '#26492f', stripe: ['#e3b43c', '#d2552b', '#2b5d80'] },
    brief: 'What did you learn from this case?',
    title: 'What I learned: honesty can be a strategy',
    lead: 'This case changed how I see persuasion and how I buy.',
    body: s => fig({ id: '5a', big: true, title: 'How the concepts work together', type: 'chain', play: true, nodes: [
        { k: 'Attention', s: 'Perception', d: 'The ad was different from other Black Friday ads. This surprise attracted attention.' },
        { k: 'Trust', s: 'Attitude', d: 'The ad listed the costs of the jacket. This honesty built trust.' },
        { k: 'Identity', s: 'Self-concept', d: 'Customers saw the brand as a match for their values. The brand then supported their self-concept.' },
        { k: 'Loyalty', s: 'Possible result', d: 'Trust and shared values can make consumers stay loyal. I found no data that proves this in this case.' }
      ] }, s) +
      cards([
        ['Persuasion without pressure', 'A brand can persuade with honesty and shared values. A discount is not always necessary.'],
        ['I changed how I buy', 'Before I buy, I check two things: if I need the item and how long it will last.']
      ])
  },
  { id: '5b', step: 5, tip: '5b · Did it work?', color: '#b8342b',
    g: { kind: 'flannel', body: '#b8342b', trim: '#2a1715' },
    brief: 'Do you think the company or marketer successfully influenced consumers?',
    title: 'Strong attention, unclear effect on sales',
    lead: 'The answer depends on what you measure.',
    body: s => fig({ id: '5b', title: 'Three levels of evidence', type: 'stairs', hint: 'Click a step to read the evidence.', nodes: [
        { k: 'Attention and response', chip: 'Strong', h: '58%', t: 'Evidence: attention and response', d: 'News outlets such as Outside and Hypebeast reported on the ad. Outside reported 13,000 new pledges in the week after the ad. Before the ad, about 8,000 consumers took the pledge.' },
        { k: 'Sales growth', chip: 'Unclear', h: '79%', t: 'Evidence: sales growth', d: 'Sales were about 540 million US dollars in the 12 months to April 2012. The Los Angeles Times reported a rise of more than 30 percent. But Outside reported that Patagonia expected sales to grow 15 to 25 percent in 2011. The ad is not the only possible cause.' },
        { k: 'Fewer purchases', chip: 'Unclear', h: '100%', t: 'Evidence: fewer purchases', d: 'Patagonia still sells jackets. Outside noted that the ad can look like reverse psychology. I found no evidence that consumers bought less.' }
      ] }, s) +
      callout('Result', 'The ad attracted attention and a strong response. No source proves that the ad raised sales or made consumers buy less.')
  },
  { id: '5c', step: 5, tip: '5c · What I will change', color: '#3b5870',
    g: { kind: 'henley', body: '#3b5870', trim: '#1d2d3a', stripe: ['#e8e1cf'] },
    brief: 'What would you do differently?',
    title: 'What I will change in the next ad',
    lead: 'The idea was strong. My plan makes the ad easier to act on and easier to trust.',
    body: s => fig({ id: '5c', all: true, title: 'My plan to improve the next ad', type: 'loop', nodes: [
        { k: 'Make action easy', t: 'Make action easy', d: 'The ad sent readers to a pledge page. I will add links to repair and resale options. Then interested readers can act at once.' },
        { k: 'Prove the claims', t: 'Prove the claims', d: 'Show data that an independent group checked. Then nobody can call the ad greenwashing.' },
        { k: 'Use social influence', t: 'Use social influence', d: 'Show real customers who repair and share their gear. Then friends and communities support the behavior.' },
        { k: 'Measure the result', t: 'Measure the result', d: 'Track repairs, resales and pledges, not only sales. Then you can see if the behavior changed. Use the result to improve the next ad.' }
      ], under: callout('Final point', 'Honest facts can persuade consumers. Their own values then guide the decision.') }, s)
  }
];

window.PW = { store, esc, STEPS, PIECES, SOURCES, defaultStory };
})();
