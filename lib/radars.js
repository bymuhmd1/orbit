// Eight weekly radars + one daily personal feed, on the schedule the email system used.
// weekday: 0=Sunday … 6=Saturday (Africa/Cairo)
export const RADARS = [
  {
    key: 'hackathons', name: 'الهاكاثونز والمسابقات', emoji: '🏆', weekday: 5, hour: 10,
    blurb: 'هاكاثونز ومسابقات برمجة وتصميم وستارت أب',
    include: ['hackathon', 'competition', 'contest', 'challenge', 'icpc', 'prize', 'award', 'jam', 'olympiad', 'call for', 'cfp', 'submit your'],
    priority: ['hackathon', 'prize', 'icpc', 'competition', 'deadline', 'registration'],
    instant: ['registration open', 'deadline', 'closing', 'last chance', 'prize pool', 'applications open'],
    sections: [
      { label: 'برمجة وICPC', has: ['icpc', 'algorithm', 'competitive programming', 'coding contest', 'leetcode', 'codeforces'] },
      { label: 'هاكاثونز', has: ['hackathon', 'jam', 'buildathon', 'datathon'] },
      { label: 'تصميم', has: ['design', 'ui', 'ux', 'branding', 'poster'] },
      { label: 'ستارت أب وابتكار', has: ['startup', 'pitch', 'innovation', 'entrepreneur', 'social impact'] },
      { label: 'ذكاء اصطناعي وبيانات', has: ['ai', 'ml', 'machine learning', 'data', 'llm'] },
    ],
  },
  {
    key: 'papers', name: 'الأوراق البحثية', emoji: '📄', weekday: 6, hour: 10,
    blurb: 'أوراق جديدة في HCI والهندسة البرمجية والذكاء الاصطناعي',
    include: ['arxiv', 'paper', 'study', 'research', 'hci', 'human-computer', 'empirical', 'dataset', 'benchmark', 'preprint'],
    priority: ['hci', 'human-computer', 'usability', 'interface', 'design', 'learning', 'llm', 'accessibility'],
    instant: [],
    sections: [
      { label: 'HCI وتجربة المستخدم', has: ['hci', 'human-computer', 'interface', 'usability', 'interaction', 'accessibility', 'ux'] },
      { label: 'هندسة برمجيات', has: ['software engineering', 'code', 'testing', 'developer', 'repository', 'bug'] },
      { label: 'ذكاء اصطناعي', has: ['llm', 'language model', 'agent', 'neural', 'ai ', 'machine learning'] },
      { label: 'تعلم وتعليم', has: ['learning', 'education', 'student', 'teaching', 'cognition'] },
    ],
  },
  {
    key: 'grants', name: 'المنح والفيلوشيبس', emoji: '🎓', weekday: 0, hour: 10,
    blurb: 'منح وفيلوشيبس وبرامج تمويل دراسي',
    include: ['scholarship', 'fellowship', 'grant', 'funded', 'tuition', 'bursary', 'master', 'phd', 'exchange program', 'summer school', 'internship program', 'application'],
    priority: ['fully funded', 'fellowship', 'scholarship', 'deadline', 'apply', 'stipend'],
    instant: ['fully funded', 'deadline', 'applications open', 'closing', 'apply now', 'last chance'],
    sections: [
      { label: 'منح دراسية', has: ['scholarship', 'tuition', 'bursary', 'bachelor', 'master', 'phd', 'study'] },
      { label: 'فيلوشيبس', has: ['fellowship', 'residency', 'leadership program'] },
      { label: 'تمويل ومسرعات', has: ['grant', 'funding', 'accelerator', 'incubator', 'seed'] },
      { label: 'كورسات وبرامج مجانية', has: ['course', 'mooc', 'certificate', 'training', 'bootcamp', 'open course'] },
    ],
  },
  {
    key: 'events', name: 'الإيفنتات والنتوركينج', emoji: '📅', weekday: 1, hour: 8,
    blurb: 'مؤتمرات ووورش وميتابس وفرص نتوركينج',
    include: ['conference', 'summit', 'meetup', 'workshop', 'forum', 'webinar', 'event', 'hackathon', 'cfp', 'call for papers', 'registration'],
    priority: ['online', 'free', 'cairo', 'egypt', 'mena', 'remote', 'registration', 'cfp'],
    instant: ['registration open', 'early bird', 'call for papers', 'cfp closes', 'sold out', 'last chance'],
    sections: [
      { label: 'مصر والمنطقة', has: ['cairo', 'egypt', 'mena', 'dubai', 'riyadh', 'amman', 'gulf', 'alexandria', 'devfest', 'gdg', 'zagazig', 'mansoura', 'khartoum', 'saudi', 'emirates'] },
      { label: 'أونلاين', has: ['online', 'virtual', 'remote', 'webinar'] },
      { label: 'مؤتمرات تقنية', has: ['conference', 'summit', 'devops', 'javascript', 'react', 'design', 'ux'] },
      { label: 'ورش وميتابس', has: ['workshop', 'meetup', 'training', 'bootcamp'] },
    ],
  },
  {
    key: 'special', name: 'الرادارات المتخصصة', emoji: '🛰️', weekday: 1, hour: 9,
    blurb: 'AI · ويب · تصميم · أمن · تعلم · شغل · اقتصاد المبدعين · علوم · سوق',
    include: ['ai', 'model', 'release', 'security', 'vulnerability', 'design', 'ux', 'react', 'node', 'next', 'job', 'remote', 'course', 'research', 'launch', 'funding', 'market', 'product', 'tool', 'open source', 'accessibility', 'browser', 'framework'],
    priority: ['security', 'vulnerability', 'cve', 'release', 'breaking', 'deprecat', 'accessibility', 'llm', 'model', 'hiring', 'remote', 'free'],
    instant: ['security advisory', 'critical vulnerability', 'cve-', 'breaking change', 'deprecat', 'security update'],
    sections: [
      { label: 'AI وتكنولوجيا ناشئة', has: ['ai', 'llm', 'model', 'agent', 'openai', 'anthropic', 'gemini', 'machine learning'] },
      { label: 'ويب وسوفتوير', has: ['react', 'next', 'node', 'javascript', 'typescript', 'css', 'framework', 'github', 'api', 'database'] },
      { label: 'تصميم وتكنولوجيا إبداعية', has: ['design', 'figma', 'ux', 'ui', 'typography', 'motion', 'accessibility', 'prototyp'] },
      { label: 'أمن رقمي', has: ['security', 'vulnerability', 'cve', 'breach', 'privacy', 'advisory'] },
      { label: 'تعلم وتعليم', has: ['course', 'tutorial', 'learning', 'education', 'mooc', 'curriculum'] },
      { label: 'شغل وكارير', has: ['job', 'hiring', 'remote', 'salary', 'internship', 'career'] },
      { label: 'علوم واكتشاف', has: ['science', 'physics', 'biology', 'study', 'quantum', 'space', 'neuroscience'] },
      { label: 'سوق وتحولات صناعة', has: ['market', 'industry', 'company', 'acquire', 'layoff', 'policy', 'regulation'] },
    ],
  },
  {
    key: 'factory', name: 'مصنع المنتجات والأفكار', emoji: '🛠️', weekday: 2, hour: 10,
    blurb: 'منتجات بتتطلق وأدوات بتترند وأفكار قابلة للتنفيذ',
    include: ['launch', 'launched', 'open source', 'tool', 'app', 'template', 'boilerplate', 'plugin', 'saas', 'show hn', 'trending', 'free', 'alternative'],
    priority: ['open source', 'free', 'launch', 'template', 'design', 'figma', 'ai', 'saas', 'github'],
    instant: ['open sourced', 'now available', 'launches', 'general availability'],
    sections: [
      { label: 'منتجات جديدة', has: ['launch', 'launched', 'introducing', 'now available', 'show hn'] },
      { label: 'أدوات مفتوحة المصدر', has: ['open source', 'github', 'repo', 'library', 'sdk'] },
      { label: 'أدوات تصميم', has: ['figma', 'framer', 'design', 'ui kit', 'template', 'icon'] },
      { label: 'فرص وأفكار', has: ['idea', 'opportunity', 'niche', 'market', 'validate'] },
    ],
  },
  {
    key: 'hirfa', name: 'حرفة · ستارت أب وبيزنس', emoji: '🏗️', weekday: 3, hour: 10,
    blurb: 'تمويل وحاضنات وشراكات وفرص لستارت أب في مصر والمنطقة',
    include: ['startup', 'funding', 'raises', 'raised', 'seed', 'series a', 'accelerator', 'incubator', 'grant', 'pitch', 'egypt', 'mena', 'investment', 'acquisition', 'partnership'],
    priority: ['egypt', 'mena', 'funding', 'seed', 'accelerator', 'grant', 'home services', 'marketplace'],
    instant: ['applications open', 'deadline', 'closing', 'now accepting', 'cohort'],
    sections: [
      { label: 'مصر والمنطقة', has: ['egypt', 'cairo', 'mena', 'saudi', 'uae', 'jordan', 'morocco', 'africa'] },
      { label: 'تمويل واستثمار', has: ['funding', 'raises', 'raised', 'seed', 'series', 'investment', 'investor'] },
      { label: 'حاضنات ومسرعات', has: ['accelerator', 'incubator', 'program', 'cohort', 'applications'] },
      { label: 'شراكات وفرص أعمال', has: ['partnership', 'pilot', 'contract', 'b2b', 'acquisition', 'marketplace', 'home service'] },
    ],
  },
  {
    key: 'product', name: 'تقرير فرص المنتجات', emoji: '🎯', weekday: 4, hour: 10,
    blurb: 'مشاكل حقيقية ناس بتشتكي منها وفرص منتجات حواليها',
    include: ['wish', 'why is there no', 'problem', 'frustrat', 'pain', 'alternative', 'need a tool', 'complaint', 'hate', 'broken', 'expensive', 'manual', 'waste'],
    priority: ['wish', 'problem', 'alternative', 'expensive', 'manual', 'frustrat', 'hate'],
    instant: [],
    sections: [
      { label: 'مشاكل وشكاوى', has: ['wish', 'problem', 'frustrat', 'hate', 'broken', 'pain', 'annoying'] },
      { label: 'بدائل وفرص سعرية', has: ['alternative', 'expensive', 'pricing', 'cheaper', 'free'] },
      { label: 'شغل يدوي وأتمتة', has: ['manual', 'spreadsheet', 'automate', 'workflow', 'repetitive'] },
      { label: 'إشارات سوق', has: ['hiring', 'demand', 'growing', 'market', 'launch'] },
    ],
  },
  {
    key: 'feed', name: 'الفيد الشخصي', emoji: '🌙', weekday: null, hour: 21,
    blurb: 'أهم حاجة حصلت النهاردة في كل مساراتك',
    include: ['ai', 'design', 'ux', 'startup', 'funding', 'launch', 'scholarship', 'fellowship', 'hackathon', 'conference', 'remote', 'research', 'product', 'tool', 'open source', 'security', 'course', 'egypt', 'mena'],
    priority: ['ai', 'design', 'ux', 'funding', 'launch', 'scholarship', 'fellowship', 'hackathon', 'remote', 'open source', 'egypt'],
    instant: [],
    sections: [],
  },
];

export const RADAR_BY_KEY = Object.fromEntries(RADARS.map((r) => [r.key, r]));
export const WEEKLY = RADARS.filter((r) => r.weekday !== null);
export const ALIASES = {
  grants: 'grants', 'منح': 'grants', papers: 'papers', 'أوراق': 'papers', research: 'papers',
  hackathons: 'hackathons', hack: 'hackathons', 'هاكاثون': 'hackathons', events: 'events', 'ايفنتات': 'events',
  special: 'special', radars: 'special', hirfa: 'hirfa', 'حرفة': 'hirfa', factory: 'factory', 'منتجات': 'factory',
  product: 'product', 'فرص': 'product', feed: 'feed', 'فيد': 'feed',
};
