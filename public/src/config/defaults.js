// Built-in content for Pamela Robinson · Fusion Force LLC.
// Seeded into Firestore by /setup and used as the fallback whenever Firestore is unreachable,
// so the website always renders. Everything here is editable in /admin afterwards.

const img = (name) => `/assets/img/${name}`;

export const SITE = {
  name: 'Fusion Force LLC',
  person: 'Pamela Robinson',
  title: 'The Executive Identity Architect',
  tagline: 'Heart-Centred Leadership',
  description: 'Pamela Robinson is a keynote speaker, corporate and leadership trainer, and founder of Fusion Force LLC: transforming presence, voice and identity for leaders worldwide.',
  email: 'info@pamela-fusionforce.com',
  phone: '+1-443-545-4565',
  address: 'PO Box 184, Schnecksville, PA 18078',
  addressLines: ['Pamela Robinson', 'PO Box 184', 'Schnecksville, PA 18078'],
  workingDays: 'Monday – Friday',
  responseTime: 'Response within 24 hours',
  serving: 'Serving clients globally',
  socials: {
    youtube: 'https://www.youtube.com/@thesubtlestandout',
    instagram: 'https://www.instagram.com/pamelamrobinson/',
    linkedin: 'https://www.linkedin.com/in/pamelamrobinsonslu/',
    facebook: '',
    x: '',
  },
  hero: {
    eyebrow: 'Pamela Robinson · Fusion Force',
    title: 'The Executive',
    highlight: 'Identity Architect',
    text: 'Heart-centred leadership for people who are ready to own every room they enter. Keynotes, corporate training and coaching that transform presence, voice and identity.',
    photo: img('hero.jpeg'),
  },
  stats: [
    { value: 1, suffix: 'M+', label: 'Audience reach' },
    { value: 20, suffix: '+', label: 'Years experience' },
    { value: 5, suffix: '+', label: 'Countries' },
  ],
  media: {
    title: 'Media Outreach',
    text: 'Fusion Force LLC has been featured across television, radio, podcasts and digital platforms, delivering powerful messages on leadership, identity and executive presence to audiences worldwide.',
    sub: 'From North America to Africa, Europe and the Caribbean, our voice continues to resonate globally.',
    highlights: [
      { icon: 'users-round', value: 1, suffix: 'M+', label: 'Audience reach' },
      { icon: 'tv', value: 6, suffix: '+', label: 'Media features' },
      { icon: 'globe', value: 5, suffix: '+', label: 'Countries' },
      { icon: 'radio', value: 4, suffix: '', label: 'Platforms' },
    ],
  },
  about: {
    title: 'Pamela Robinson',
    intro: 'Pamela Robinson is a keynote speaker, corporate and leadership trainer, founder of Fusion Force and a recognised expert in sales and marketing support for hospitality companies.',
    text: '**Professional Background**\nWith over 15 years of experience in the hospitality industry, Pamela has established herself as a leading expert in sales and marketing support for luxury brands and corporate clients worldwide. She has led high-performing teams across the Caribbean, Asia and North America.\n\n**Leadership Philosophy**\nMy approach to leadership is rooted in emotional intelligence and authentic connection. I believe that true transformation happens when leaders connect with both their teams and their own purpose.\n\n**Education**\nPamela holds an MS from the University of Salford (UK), a diploma in Counselling and Psychology, a diploma in Communication for Journalism from Penn State, and a certificate from Cornell University.',
    bullets: ['Keynote Speaker', 'Leadership Trainer', 'Hospitality Expert', 'Global Experience'],
    photo: img('portrait.jpeg'),
    photo2: img('jetc-keynote.png'),
  },
  newsletter: {
    title: 'Monthly Newsletter',
    subtitle: 'Get exclusive insights and industry updates delivered to your inbox.',
    benefits: ['Leadership strategies', 'Industry updates', 'Case studies', 'Event announcements', 'Exclusive content', 'Success stories'],
    image: img('newsletter.png'),
    pdf: '/assets/docs/fusion-force-newsletter-december-2025.pdf',
  },
  ebook: {
    title: 'Lead With a Heart',
    subtitle: 'Inspiring Extra-Ordinary Leadership',
    text: 'Subscribe for exclusive speaking tips and industry insights, and receive Pamela\'s free leadership eBook as a welcome gift.',
    cover: img('lead-with-a-heart.png'),
    file: '/assets/docs/lead-with-a-heart.pdf',
  },
  expressions: {
    eyebrow: 'Fireside Chat Series',
    title: 'Expressions',
    subtitle: 'A safe haven for women to be seen, heard and authentically themselves.',
    text: 'Expressions is Pamela\'s fireside chat series: intimate gatherings where real conversations and genuine connection flourish. Women come together to share stories, ask courageous questions and leave with the confidence to show up fully in every room.',
    club: 'The HonourHer Expressions Club is a women-only initiative dedicated to empowerment, authenticity and connection. Imagine women gathering around beautifully set tables, dressed elegantly, sharing stories and expressing themselves freely over brunches and luncheons. The club celebrates womanhood in all its diversity, creates inspiring spaces for growth and builds lasting bonds through shared experiences.',
    cover: img('expressions/expressions-11.jpg'),
    photoCredit: 'Photography: McKinney Media',
    video: '',
  },
  poweredBy: { name: 'Keypole Technologies', url: '' },
  announcement: { enabled: false, text: '', link: '' },
};

// Signature programmes announced in the Fusion Force newsletters (2026).
export const PROGRAMS = [
  { slug: 'ai-integrated-service-excellence', name: 'AI-Integrated Service Excellence', icon: 'zap', order: 1, summary: 'Blending human warmth with smart tools so teams deliver faster, more personal service without losing the human touch.' },
  { slug: 'next-gen-leadership-bootcamp', name: 'Next-Gen Leadership Bootcamp', icon: 'crown', order: 2, summary: 'An intensive for emerging leaders: presence, decision-making, communication with authority and leading people through change.' },
  { slug: 'emotional-intelligence-accelerator', name: 'Emotional Intelligence Accelerator', icon: 'heart-handshake', order: 3, summary: 'Practical emotional intelligence for leaders and teams: self-awareness, empathy and trust that lift morale and collaboration.' },
  { slug: 'future-ready-teams-initiative', name: 'Future-Ready Teams Initiative', icon: 'users-round', order: 4, summary: 'Preparing teams for 2026\'s evolving workplace, where innovation meets empathy and strategy drives impact.' },
  { slug: 'transformational-coaching-series', name: 'Transformational Coaching Series', icon: 'sparkles', order: 5, summary: 'A multi-session coaching journey for executives ready to redesign their identity, presence and leadership legacy.' },
];

// Clients, sponsors and affiliations (logos can be uploaded in Admin → Partners & sponsors).
export const PARTNERS = [
  { name: 'Hotel Bethlehem', kind: 'client', note: 'Bethlehem, Pennsylvania', order: 1 },
  { name: 'Fond St. Jacques Agro-Tourism Park', kind: 'client', note: 'Saint Lucia', order: 2 },
  { name: 'Bank of the Philippines', kind: 'client', note: 'Leadership & service excellence', order: 3 },
  { name: 'Department of Justice', kind: 'client', note: 'Training', order: 4 },
  { name: 'Balance and Bloom', kind: 'client', note: 'Training', order: 5 },
  { name: 'National Skills Development Centre', kind: 'client', note: 'Training', order: 6 },
  { name: 'IMEX America', kind: 'client', note: 'Speaking', order: 7 },
  { name: 'Unique Speaker Bureau International', kind: 'affiliation', note: 'Speaker bureau', order: 8 },
  { name: 'Joyful Giving', kind: 'sponsor', note: 'Expressions host partner', order: 9 },
  { name: 'McKinney Media', kind: 'sponsor', note: 'Expressions photography', order: 10 },
];

// Past newsletter issues (the PDFs live in /assets/docs; new ones can be uploaded from the admin).
export const NEWSLETTERS = [
  { slug: 'december-2025', title: 'December Milestones · New Clients · Global Engagements', month: '2025-12', cover: img('newsletter-december-2025.jpg'), pdf: '/assets/docs/fusion-force-newsletter-december-2025.pdf', summary: 'The new website launch, the HonourHer Expressions Club, client news from Hotel Bethlehem and Saint Lucia, and a speaking engagement in Dubai.', order: 1 },
  { slug: 'november-2025', title: 'Last-Minute Q4 & Q1 Speaking and Training Engagements', month: '2025-11', cover: img('newsletter-november-2025.jpg'), pdf: '/assets/docs/fusion-force-newsletter-november-2025.pdf', summary: 'Next-gen leadership programmes for 2026, a new client spotlight in Saint Lucia, HR Power Hour and Leadership Pulse 2025.', order: 2 },
];

export const SERVICES = [
  {
    slug: 'keynote-speaking', name: 'Keynote Speaking', icon: 'mic', order: 1, featured: true,
    summary: 'High-energy keynotes for conferences, corporate events and associations that ignite courage, clarity and connection.',
    body: 'Pamela doesn\'t just speak, she transforms. Her keynotes blend story, research and lived global experience into a message audiences remember long after the event. Every keynote is tailored to your theme, your audience and the outcome you want them to walk away with.',
    topics: ['Heart-centred leadership', 'Executive presence', 'Owning your identity', 'Confidence under pressure', 'Leading through change', 'Women in leadership'],
  },
  {
    slug: 'corporate-training', name: 'Corporate Training', icon: 'presentation', order: 2, featured: true,
    summary: 'Interactive leadership development and team training that turns insight into everyday behaviour.',
    body: 'Practical, interactive programmes for leadership teams and front-line staff. Pamela designs every session around real scenarios from your organisation so teams leave aligned, energised and equipped with tools they use the next morning.',
    topics: ['Leadership development', 'Emotional intelligence', 'Team alignment', 'Customer service excellence', 'Communication with authority', 'Building trust'],
  },
  {
    slug: 'sales-marketing-support', name: 'Sales & Marketing Support', icon: 'trending-up', order: 3, featured: true,
    summary: 'Hospitality sales strategy and marketing support for hotels, luxury brands and destination companies.',
    body: 'Drawing on more than 15 years in hospitality sales and marketing, Pamela helps hotels, luxury brands and corporate clients sharpen their positioning, grow group and event business and build sales teams that sell with confidence.',
    topics: ['Hospitality sales strategy', 'Group & event sales', 'Brand positioning', 'Global travel insight', 'Sales team coaching', 'Client relationships'],
  },
  {
    slug: 'workshops', name: 'Workshops', icon: 'users-round', order: 4, featured: true,
    summary: 'Hands-on workshops on voice, presence and identity, virtual or in person, for groups of every size.',
    body: 'Small-group and large-group workshops where participants practise, reflect and leave with a personal plan. Popular formats include half-day intensives, leadership retreats and multi-week cohorts.',
    topics: ['Introduce yourself with confidence', 'Reclaim your voice', 'Presence that speaks first', 'Personal brand & identity', 'Faith & purpose'],
  },
  {
    slug: 'media-commentary', name: 'Media & Commentary', icon: 'radio', order: 5, featured: true,
    summary: 'Expert commentary on confidence, leadership, hospitality and the global travel landscape.',
    body: 'Pamela has appeared on television, radio and podcasts in the United States, South Africa and St. Lucia. She brings clarity, cultural awareness and warmth to conversations that matter.',
    topics: ['Television interviews', 'Radio & podcasts', 'Hospitality & travel trends', 'Leadership & confidence'],
  },
  {
    slug: 'consultation', name: 'Consultation', icon: 'messages-square', order: 6, featured: true,
    summary: 'One-to-one and executive coaching consultations to design your next chapter of leadership.',
    body: 'A focused consultation to understand where you or your team are now and design the path forward, whether that is a single coaching session, an executive programme or a speaking engagement.',
    topics: ['Executive coaching', 'Leadership assessments', 'Programme design', 'Speaking engagement planning'],
  },
];

export const EVENTS = [
  {
    slug: 'own-the-room-symposium', title: 'Own The Room Symposium', subtitle: 'Transforming Presence, Voice & Identity',
    date: '2026-10-01', time: '9:00 AM – 12:30 PM ET', venue: 'Historic Hotel Bethlehem', city: 'Bethlehem, PA', order: 1, featured: true,
    image: img('hotel-bethlehem.jpeg'),
    registerUrl: 'https://www.eventbrite.com/e/own-the-room-symposium-transforming-presence-voice-and-identity-tickets-1998214181407?aff=oddtdtcreator',
    summary: 'A transformative leadership experience for women ready to elevate their presence, voice and identity. Too many women have stumbled when asked to introduce themselves. Not anymore.',
    quote: 'Attendees will learn how to interrupt fear, reclaim their voice, and embody presence that speaks before they do.',
    body: 'Own The Room is a transformative leadership experience designed to strengthen confidence, elevate presence and support women as they step into their leadership with intention. It brings together women leaders, emerging leaders, entrepreneurs and decision makers from across the Greater Lehigh Valley and beyond, creating a unique environment for leadership development, connection and professional growth.\n\nToo many women have stumbled when asked to introduce themselves. Too many have been spoken over before saying a word. Too many have shrunk in rooms where they belong.\n\nOn October 1, 2026, Fusion Force will host the Own The Room Symposium at the Historic Hotel Bethlehem in Bethlehem, Pennsylvania. This transformational symposium is designed to elevate women\'s presence, voice and identity so they feel belonging and carry themselves with grounded expression.\n\nThrough interactive sessions, expert guidance and meaningful connections, women will leave empowered to own every room they enter.',
    tags: ['Leadership development', 'Voice & presence', 'Identity workshop', 'Networking'],
  },
  {
    slug: 'expressions-fireside-chat', title: 'Expressions: Fireside Chat Series', subtitle: 'Seen, heard and authentically yourself',
    date: '', time: '', venue: 'Fusion Force', city: 'Lehigh Valley, PA', order: 2, featured: false,
    image: img('expressions/expressions-01.jpg'), registerUrl: '',
    summary: 'A safe haven for women to be seen, heard and authentically themselves, where real conversations and genuine connection flourish.',
    quote: '', body: 'Expressions is an intimate fireside chat series hosted by Pamela Robinson. Each gathering creates space for honest stories, courageous questions and the kind of connection that changes how women show up in every room.',
    tags: ['Community', 'Conversation', 'Women in leadership'],
  },
];

export const BOOKS = [
  {
    slug: 'scripting-with-faith', title: 'Scripting With Faith', subtitle: 'A Journey to Your Dreams', author: 'Pamela M. Robinson', order: 1, featured: true,
    cover: img('scripting-with-faith.png'), buyUrl: 'https://buy.stripe.com/4gM14pbda6ES1Nw8qlgUM00', price: '',
    summary: 'A faith-filled guide: discover how to align your heart, mind and spirit to script the life you were meant to live. Practical steps, reflection and prayer to walk boldly toward your dreams.',
    features: [{ icon: 'book-open', value: 'Interactive', label: 'workbook included' }, { icon: 'clock', value: '6-week', label: 'journey plan' }],
    badges: ['Faith-based', 'Heart-centred', 'For dreamers'],
  },
];

export const TESTIMONIALS = [
  { name: 'Event Organizer', role: '', company: 'IMEX America', quote: 'Pamela doesn\'t just speak, she transforms. Her sessions ignite courage, clarity and connection.', order: 1 },
  { name: 'Vice President of Sales', role: '', company: 'Luxury Hotel Group', quote: 'Her energy is unmatched. Our team left inspired and aligned.', order: 2 },
  { name: 'Development Director', role: '', company: 'Russian Hospitality Awards', quote: 'Pamela was exceptionally well-spoken, engaging, and demonstrated a deep understanding of the hospitality industry.', order: 3 },
];

export const PRESS = [
  { outlet: 'WFMZ News', country: 'USA', kind: 'Television', icon: 'tv', order: 1, text: 'Featured for expert commentary on the rising cost of airline tickets and its impact on travellers and organisations.', url: '' },
  { outlet: 'DBS St. Lucia', country: 'St. Lucia', kind: 'Television', icon: 'tv', order: 2, text: 'Television appearance highlighting Pamela\'s work as The Confidence Architect and her influence across the Caribbean and beyond.', url: '' },
  { outlet: 'Radio 702', country: 'South Africa', kind: 'Radio', icon: 'radio', order: 3, text: 'Interviewed on confidence, leadership and navigating professional spaces with authority.', url: '' },
  { outlet: 'Alex FM', country: 'South Africa', kind: 'Radio', icon: 'radio', order: 4, text: 'Featured guest discussing empowerment, personal development and industry trends.', url: '' },
  { outlet: 'Soufrière FM', country: 'St. Lucia', kind: 'Radio', icon: 'radio', order: 5, text: 'Shared insights on leadership, confidence and community impact.', url: '' },
  { outlet: 'Africa Events Connect', country: 'Podcast', kind: 'Podcast', icon: 'mic', order: 6, text: 'Guest expert on global events, hospitality and the power of confidence in professional environments.', url: '' },
];

export const GALLERY = [
  { title: 'Keynote Excellence', caption: 'Joint Engineer Training Conference & Expo', image: img('jetc-keynote.png'), album: 'moments', order: 1 },
  { title: 'Main Stage Presence', caption: 'Inspiring the next generation', image: img('school-talk.jpeg'), album: 'moments', order: 2 },
  { title: 'Heart-Centred Leadership', caption: 'Speaking with purpose', image: img('hero.jpeg'), album: 'moments', order: 3 },
  { title: 'Hotel Bethlehem', caption: 'Planning Own The Room', image: img('hotel-bethlehem-visit.jpeg'), album: 'moments', order: 4 },
  { title: 'Corporate Training', caption: 'Leadership in action', image: img('stage.png'), album: 'moments', order: 5 },
  { title: 'Pamela Robinson', caption: 'The Executive Identity Architect', image: img('portrait.jpeg'), album: 'moments', order: 6 },
  ...[11, 1, 7, 3, 5, 9, 2, 4, 6, 8, 10].map((n, i) => ({
    title: i === 0 ? 'Expressions: the circle' : 'Expressions Fireside Chat', caption: 'HonourHer Expressions · Photo: McKinney Media',
    image: img(`expressions/expressions-${String(n).padStart(2, '0')}.jpg`), album: 'expressions', order: 20 + i,
  })),
];

export const FAQS = [
  { q: 'What kinds of engagements does Pamela accept?', a: 'Keynote speeches, workshops, corporate training and consultations, for conferences, corporate events, associations, schools and faith communities.', order: 1 },
  { q: 'Can Pamela speak virtually?', a: 'Yes. Every format is available in person or virtually, so you can choose what suits your event and audience.', order: 2 },
  { q: 'How quickly will we hear back?', a: 'Pamela reviews every booking request personally and replies within 24 hours on working days (Monday to Friday).', order: 3 },
  { q: 'Does Pamela travel internationally?', a: 'Yes. Pamela serves clients globally and has spoken across North America, Africa, Europe and the Caribbean.', order: 4 },
  { q: 'Can a keynote be tailored to our theme?', a: 'Always. Each keynote and training is designed around your theme, your audience and the outcome you want them to leave with.', order: 5 },
  { q: 'How do I get the free eBook?', a: 'Subscribe to the monthly newsletter and the download link for "Lead With a Heart" appears straight away.', order: 6 },
];

export const ENGAGEMENTS = [['keynote', 'Keynote speech'], ['workshop', 'Workshop'], ['training', 'Corporate training'], ['consultation', 'Consultation'], ['media', 'Media interview'], ['other', 'Something else']];

// The video series (Admin → Videos). The newest plays first.
export const VIDEOS = [
  { youtubeId: 'M-OZAHjyLVk', url: 'https://www.youtube.com/shorts/M-OZAHjyLVk', portrait: true, title: 'The Truth About Building a Life and a Career on Your Own Terms', description: 'Why I admire Emma Grede: we see work-life balance the same way.', featured: true, addedAt: '2026-12-22T00:00:00.000Z' },
];
