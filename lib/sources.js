// Free sources only: public RSS/Atom feeds, arXiv, OpenAlex, NVD, remotive, arbeitnow,
// and the tech-conferences public JSON dataset. No keys, no paid APIs, no accounts.
export const SOURCES = [
  // ---- Grants & fellowships ------------------------------------------------
  { id: 's4d', label: 'Scholars4Dev', kind: 'rss', url: 'https://www.scholars4dev.com/feed/', tier: 2, only: ['grants'] },
  { id: 'od', label: 'Opportunity Desk', kind: 'rss', url: 'https://opportunitydesk.org/feed/', tier: 2, only: ['grants', 'events'] },
  { id: 'ofa', label: 'Opportunities for Africans', kind: 'rss', url: 'https://www.opportunitiesforafricans.com/feed/', tier: 2, only: ['grants', 'events'] },
  { id: 'ocorners', label: 'Opportunities Corners', kind: 'rss', url: 'https://opportunitiescorners.info/feed/', tier: 3, only: ['grants'] },
  { id: 'profellow', label: 'ProFellow', kind: 'rss', url: 'https://www.profellow.com/feed/', tier: 2, only: ['grants'] },

  // ---- Hackathons & competitions ------------------------------------------
  { id: 'devto-hack', label: 'DEV · hackathon', kind: 'rss', url: 'https://dev.to/feed/tag/hackathon', tier: 3, only: ['hackathons'] },
  { id: 'hn-hack', label: 'HN · hackathon', kind: 'hn', query: 'hackathon', days: 14, pointsMin: 2, tier: 3, only: ['hackathons'] },
  { id: 'devevents', label: 'dev.events', kind: 'devevents', url: 'https://dev.events/rss.xml', tier: 2, only: ['events', 'hackathons'] },
  { id: 'codeforces', label: 'Codeforces', kind: 'codeforces', tier: 1, only: ['hackathons'] },

  // ---- Events & networking ------------------------------------------------
  { id: 'confs', label: 'tech-conferences', kind: 'confs', tier: 2, only: ['events'] },
  { id: 'gdg-cairo', label: 'GDG Cairo', kind: 'gdg', chapters: ['gdg-cairo'], tier: 1, only: ['events'] },
  { id: 'gdg-alex', label: 'GDG Alexandria', kind: 'gdg', chapters: ['gdg-alexandria'], tier: 1, only: ['events'] },

  // ---- HIRFA / startup & business ----------------------------------------
  { id: 'tc-startups', label: 'TechCrunch Startups', kind: 'rss', url: 'https://techcrunch.com/category/startups/feed/', tier: 2, only: ['hirfa', 'product'] },
  { id: 'crunchbase', label: 'Crunchbase News', kind: 'rss', url: 'https://news.crunchbase.com/feed/', tier: 2, only: ['hirfa'] },
  { id: 'sifted', label: 'Sifted', kind: 'rss', url: 'https://sifted.eu/feed', tier: 2, only: ['hirfa'] },
  { id: 'wamda', label: 'Wamda (MENA)', kind: 'rss', url: 'https://www.wamda.com/feed', tier: 2, only: ['hirfa', 'events'] },
  { id: 'dne', label: 'Daily News Egypt', kind: 'rss', url: 'https://www.dailynewsegypt.com/feed/', tier: 2, only: ['hirfa'] },

  // ---- Research papers ----------------------------------------------------
  { id: 'arxiv-hc', label: 'arXiv cs.HC', kind: 'rss', url: 'https://export.arxiv.org/api/query?search_query=cat:cs.HC&sortBy=submittedDate&sortOrder=descending&max_results=25', tier: 1, only: ['papers'] },
  { id: 'arxiv-se', label: 'arXiv cs.SE', kind: 'rss', url: 'https://export.arxiv.org/api/query?search_query=cat:cs.SE&sortBy=submittedDate&sortOrder=descending&max_results=20', tier: 1, only: ['papers'] },
  { id: 'openalex', label: 'OpenAlex', kind: 'openalex', tier: 1, only: ['papers'] },

  // ---- Creative & product factory ----------------------------------------
  { id: 'ph', label: 'Product Hunt', kind: 'rss', url: 'https://www.producthunt.com/feed', tier: 2, only: ['factory', 'product', 'special'] },
  { id: 'hn-show', label: 'Show HN', kind: 'hn', tags: 'show_hn', pointsMin: 8, days: 7, tier: 3, only: ['factory', 'product'] },
  { id: 'ghtrend', label: 'GitHub Trending', kind: 'rss', url: 'https://mshibanami.github.io/GitHubTrendingRSS/daily/all.xml', tier: 3, only: ['factory'] },

  // ---- Product opportunity -----------------------------------------------
  { id: 'hn-wish', label: 'HN · "I wish"', kind: 'hn', query: '"I wish"', days: 14, pointsMin: 5, tier: 3, only: ['product'] },
  { id: 'hn-ask', label: 'HN · Ask "tool for"', kind: 'hn', tags: 'ask_hn', query: 'tool for', days: 21, pointsMin: 3, tier: 3, only: ['product'] },
  { id: 'hn-nobuild', label: 'HN · "why is there no"', kind: 'hn', query: '"why is there no"', days: 21, pointsMin: 1, tier: 3, only: ['product'] },
  { id: 'hn-alt', label: 'HN · "alternative to"', kind: 'hn', query: '"alternative to"', days: 10, pointsMin: 3, tier: 3, only: ['product'] },
  { id: 'arbeitnow', label: 'Arbeitnow jobs', kind: 'arbeitnow', tier: 3, only: ['product', 'special'] },

  // ---- Specialized radars -------------------------------------------------
  { id: 'openai', label: 'OpenAI', kind: 'rss', url: 'https://openai.com/news/rss.xml', tier: 1, only: ['special'] },
  { id: 'googleai', label: 'Google AI', kind: 'rss', url: 'https://blog.google/technology/ai/rss/', tier: 1, only: ['special'] },
  { id: 'hf', label: 'Hugging Face', kind: 'rss', url: 'https://huggingface.co/blog/feed.xml', tier: 2, only: ['special'] },
  { id: 'simonw', label: 'Simon Willison', kind: 'rss', url: 'https://simonwillison.net/atom/everything/', tier: 2, only: ['special'] },
  { id: 'node', label: 'Node.js Blog', kind: 'rss', url: 'https://nodejs.org/en/feed/blog.xml', tier: 1, only: ['special'] },
  { id: 'nextjs', label: 'Next.js', kind: 'rss', url: 'https://nextjs.org/feed.xml', tier: 1, only: ['special'] },
  { id: 'react', label: 'React', kind: 'rss', url: 'https://react.dev/rss.xml', tier: 1, only: ['special'] },
  { id: 'ghblog', label: 'GitHub Blog', kind: 'rss', url: 'https://github.blog/feed/', tier: 2, only: ['special'] },
  { id: 'webdev', label: 'web.dev', kind: 'rss', url: 'https://web.dev/feed.xml', tier: 1, only: ['special'] },
  { id: 'nvd', label: 'NVD / CVE', kind: 'nvd', tier: 1, only: ['special'] },
  { id: 'smashing', label: 'Smashing Magazine', kind: 'rss', url: 'https://www.smashingmagazine.com/feed/', tier: 2, only: ['special'] },
  { id: 'ala', label: 'A List Apart', kind: 'rss', url: 'https://alistapart.com/main/feed/', tier: 2, only: ['special'] },
  { id: 'uxdc', label: 'UX Collective', kind: 'rss', url: 'https://uxdesign.cc/feed', tier: 3, only: ['special'] },
  { id: 'nng', label: 'NN/g', kind: 'rss', url: 'https://www.nngroup.com/feed/rss/', tier: 1, only: ['special'] },
  { id: 'ocw', label: 'Open Culture', kind: 'rss', url: 'https://www.openculture.com/feed', tier: 2, only: ['special', 'grants'] },
  { id: 'fcc', label: 'freeCodeCamp', kind: 'rss', url: 'https://www.freecodecamp.org/news/rss/', tier: 3, only: ['special'] },
  { id: 'wwr', label: 'We Work Remotely', kind: 'rss', url: 'https://weworkremotely.com/categories/remote-programming-jobs.rss', tier: 2, only: ['special'] },
  { id: 'remotive', label: 'Remotive jobs', kind: 'remotive', tier: 2, only: ['special'] },
  { id: 'quanta', label: 'Quanta', kind: 'rss', url: 'https://www.quantamagazine.org/feed/', tier: 1, only: ['special'] },

  // ---- Personal daily feed (open pool) -----------------------------------
  { id: 'tc', label: 'TechCrunch', kind: 'rss', url: 'https://techcrunch.com/feed/', tier: 2, only: ['feed'] },
  { id: 'verge', label: 'The Verge', kind: 'rss', url: 'https://www.theverge.com/rss/index.xml', tier: 2, only: ['feed'] },
  { id: 'restofworld', label: 'Rest of World', kind: 'rss', url: 'https://restofworld.org/feed/latest/', tier: 2, only: ['feed', 'hirfa'] },
  { id: 'hn-front', label: 'Hacker News', kind: 'rss', url: 'https://news.ycombinator.com/rss', tier: 3, only: ['feed'] },
  { id: 'lobsters', label: 'Lobsters', kind: 'rss', url: 'https://lobste.rs/rss', tier: 3, only: ['feed', 'special'] },
];

export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));
