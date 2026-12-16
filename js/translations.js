/* ============================================
   Language Translation System
   Supports English and Spanish
   ============================================ */

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.blog': 'Blog',
    'nav.about': 'About',
    'nav.events': 'Events',
    'nav.shop': 'Shop',
    'nav.contact': 'Contact',
    
    // Hero Section
    'hero.title': 'Where Books Meet the Stars',
    'hero.tagline': 'Bookish moments and book club events from Puerto Rico',
    'hero.intro': 'Welcome to my corner of the literary universe. Come meet readers and Puerto Rican authors at our book club events, and follow along on Instagram for daily bookish content.',
    'hero.btn.events': 'See the events',
    'hero.btn.club': 'Join the book club',
    'home.meet.text': 'I am a reader in Puerto Rico who shares honest opinions about the books I love, from fantasy and romance to historical and literary fiction. I also run the Book Club Extravaganza, a monthly club where readers meet, in person and online.',
    'home.meet.about': 'Read my story',
    'home.meet.club': 'Join the book club',
    'home.alt.hero': 'Chikielau in a black hat and a star-and-moon top, reaching for a book on a bookshelf.',
    'home.alt.meet': 'Chikielau smiling in a bookstore, holding two books.',
    
    // Featured Posts Section
    
    // Instagram Section
    'instagram.title': 'Follow My Reading Journey',
    'instagram.subtitle': 'Join me on Instagram for daily book content, aesthetic photos, and behind-the-scenes moments',
    'instagram.btn.follow': 'Follow on Instagram',
    
    // Footer
    'footer.newsletter.title': 'Join My Book Club',
    'footer.newsletter.text': 'Get weekly book recommendations and exclusive content delivered to your inbox!',
    'footer.newsletter.placeholder': 'Your email address',
    'footer.newsletter.btn': 'Subscribe',
    'newsletter.archive': 'Browse Past Newsletters',
    'footer.social.title': 'Follow Me',
    'footer.copyright': '© 2026 Chikielau. All rights reserved.',
    
    // 404 Page
    'error.404.title': '404',
    'error.404.message': 'This page has drifted beyond the stars. Let\'s get you back to familiar constellations.',
    'error.404.btn': 'Return Home',
    'blog.search.placeholder': 'Search reviews...',
    
    // Modal
    'modal.title': 'Join the Book Club',
    'modal.description': 'Get weekly book recommendations and exclusive content delivered straight to your inbox!',
    'modal.btn.subscribe': 'Subscribe',
    
    // Form Messages
    'form.error.required': 'This field is required',
    'form.error.email': 'Please enter a valid email address',
    'form.success': 'Thank you! Your message has been sent successfully.',
    'form.sending': 'Sending...',
    'form.error.server': 'Sorry, there was an error sending your message. Please try again.',
    'form.error.network': 'Network error. Please check your connection and try again.',
    
    // Coming Soon
    'comingsoon.title': 'Coming Soon',
    'comingsoon.shop': 'Curated book merchandise and exclusive recommendations are launching soon. Check back for cosmic treasures.',
    
    // About Page
    'about.hero.title': 'Hello, I\'m Chikielau',
    'about.hero.intro': 'Welcome to my celestial corner of the internet where darkness meets golden light. I\'m a passionate book lover, reader, and your guide through the magical world of literature.',
    'about.hero.tagline': 'Let\'s explore the universe one page at a time',
    'about.alt.hero': 'Chikielau smiling in a sun-face patterned top, standing in front of a pastel mural.',
    'about.story.title': 'My Story',
    'about.story.p1': 'My love affair with books began in childhood, curled up in my mother\'s library surrounded by the scent of old paper and the whisper of turning pages. That magical space, with its towering shelves and golden afternoon light, became my sanctuary, a place where I could travel to distant worlds, meet unforgettable characters, and discover truths about myself.',
    'about.story.p2': 'Years later, I created Chikielau as a way to share that same magic with fellow book lovers. The name itself is a reflection of my journey, a blend of whimsy and wonder, much like the stories I cherish most. Here, I combine my passion for literature with my love of celestial aesthetics, creating a space that feels both timeless and enchanting.',
    'about.story.p3': 'What started as a personal reading journal has blossomed into a community of kindred spirits who believe that books have the power to transform us. Through honest opinions, thoughtful recommendations, and genuine conversations about the stories that move us, I hope to help you discover your next favorite book.',
    'about.story.p4': 'When I\'m not reading (which is rare!), you\'ll find me sipping coffee in cozy cafes and bookstores, hunting for books that truly catches my attention, or photographing beautiful book covers and capturing bookish moments for my social media. I believe that reading is not just a hobby, it\'s a way of life, a form of self-care, and a bridge that connects us all.',
    'about.stats.summary': '150+ books read this year, an average rating of 4.2, 12 favorite genres and 500+ books waiting on my to-read pile.',
    'about.purpose.title': 'My Purpose',
    'about.purpose.statement': 'I want to make reading a place you want to come back to.',
    'about.purpose.honest.title': 'Honest opinions',
    'about.purpose.honest.text': 'When I talk about a book, I say what worked for me and what didn\'t.',
    'about.purpose.mood.title': 'Books for every mood',
    'about.purpose.mood.text': 'Fantasy, romance, historical and literary fiction, so you can choose by what you feel like reading.',
    'about.purpose.together.title': 'Reading together',
    'about.purpose.together.text': 'Follow along on Instagram, TikTok and Goodreads, and meet me at book club events.',
    'about.events.title': 'My Events',
    'about.events.intro': 'I hosted my first event in April as a thank you to the bookish community. The readers who follow along, comment and share what they love gave this space its life, and I wanted to thank them in person. What began as a gesture of gratitude has grown into gatherings where readers meet the Puerto Rican authors behind the books they love.',
    'about.events.intro2': 'On April 19, 2026, Studio 1756 in Santurce brought together more than 300 attendees, 22 authors and over 10 local businesses. People took the microphone, browsed tables of books, prints and handmade goods, and had their books signed.',
    'about.events.july.title': 'July 2026',
    'about.events.july.text': 'A joint event between two book clubs, who talked about two Puerto Rican books together with the authors, at a park in front of the beach.',
    'about.events.june.title': 'June 2026',
    'about.events.june.text': 'Another gathering with readers and authors, with people taking the microphone and books on display.',
    'about.events.latest.title': 'April 19, 2026: Book Club Extravaganza',
    'about.events.latest.text': 'At Studio 1756 in Santurce, more than 300 attendees, 22 authors and over 10 local businesses came together.',
    'about.events.grew.title': 'How it grew',
    'about.events.grew.text': 'The April fair began as a thank you to the community and became a celebration of Puerto Rican literature, with local bookstores, book-related businesses and coffee stands alongside the authors and content creators. The gatherings kept going: another event followed in June, and in July came a joint event between two book clubs, who talked about two Puerto Rican books together with the authors at a park in front of the beach.',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'footer.privacy': 'Privacy & Cookies',
    'footer.terms': 'Terms of Use',
    'footer.accessibility': 'Accessibility',
    'skip.link': 'Skip to main content',
    'review.disclosure': 'Some of the books I review were sent to me free, and others I bought myself. I was not paid for these reviews, and my opinions are my own.',
    'review.disclosure.link': 'Read the disclosure',
    'form.newsletter.success': 'Check your email to confirm your subscription!',
    'form.error.rate': 'Too many attempts. Please try again later.',
    'form.error.invalid': 'Please check the form and try again.',
    'form.error.unavailable': 'The service is temporarily unavailable. Please try again soon.',
    'aria.theme.toggle': 'Toggle light/dark mode',
    'aria.back.top': 'Back to top',
    'share.copy': 'Copy link',
    'share.share': 'Share',
    'share.copied': 'Link copied!',
    'post.readtime': '· {mins} min read',
    'reading.challenge': '{year} Reading Challenge',
    'reading.books': '{read} of {goal} books ({pct}%)',
    'reading.complete': '{progress}% complete',
    'instagram.loading': 'Loading Instagram posts...',
    'instagram.error': 'Unable to load Instagram posts',
    'instagram.empty': 'No posts available',
    'instagram.visit': 'Visit Instagram',
    'newsletter.page.title': 'The Chikielau Newsletter',
    'newsletter.page.text': 'New reviews, reading recommendations and the occasional literary discovery, straight to your inbox.',
    'newsletter.page.note': 'You will get a confirmation email first, and you can unsubscribe at any time.',
    'instagram.post.view': 'View Instagram post: {caption}',
    'instagram.post.alt': 'Instagram post',
    'blog.title': 'Book Reviews',
    'blog.subtitle': 'Dive into my cosmic collection of book reviews. From contemporary fiction to epic fantasy, discover honest ratings, thoughtful analysis, and recommendations that shine as bright as the stars.',
    'blog.filter.all': 'All',
    'blog.filter.label': 'Filter reviews by genre',
    'blog.search.label': 'Search book reviews',
    'blog.status.all': 'Showing all {total} reviews',
    'blog.status.some': 'Showing {shown} of {total} reviews',
    'blog.status.none': 'No reviews match. Try another genre or a different search.',
    'about.collabs.title': 'Collaborations',
    'about.collabs.thanks': 'Thank you to the authors, like Anjanette Delgado, commercial publishers like Penguin Random House, book-related businesses, local businesses, libraries and companies (Sally Hansen among them, through an agency) who have trusted me and my content as Chikielau. I am grateful for every opportunity to collaborate with you. Each collaboration has been a special experience that helped me grow and keep sharing my passion for literature with this beautiful community.',
    'about.collabs.alt1': 'Glass mug of coffee with a phoenix design, from a book review collaboration with Cenizas de Papel Bookstore.',
    'about.collabs.alt2': 'A smiling woman holding a gift basket of bookish goodies from the Cenizas de Papel Bookstore collaboration.',
    'about.collabs.alt3': 'A yellow padded envelope held up in front of a bookshelf, labelled Book Mail, from the Paws_Pages_ collaboration.',
    'about.collabs.alt4': 'Review graphic for the book Las Bichotas by Anjanette Delgado, rated 5 out of 5 stars.',
    'about.collabs.alt5': 'A woman peeking over a bookish merch bag from Booky Lovers Shop.',
    'about.collabs.alt6': 'A smiling woman wearing headphones and holding a Sally Hansen PR box of nail products.',
    'about.collabs.socials': 'Chikielau on social media',
    'about.collabs.intro': 'Here you can see some of my experiences. To see more of my collaborations, feel free to visit my socials.',
    'about.collabs.item': 'Collaboration {n}',
    'about.collabs.view': 'View on Instagram',
    'about.collabs.note': 'My approach to free books and sponsorships is in the',
    'about.collabs.watch': 'Watch here',
    'about.collabs.close': 'Close',
    'about.collabs.embedNote': 'This post is loaded from Instagram.',
    'about.collabs.openIg': 'Open on Instagram',
    'about.collabs.privacy': 'Pressing a picture loads its post from Instagram, which can see your IP address and may set cookies. Nothing is loaded from Instagram until you press one.',
    'about.touches.title': 'A Few of My Favorite Things',
    'about.touch.spot': 'Reading Spot',
    'about.touch.spot.text': 'A velvet armchair by the window with a soft throw blanket, a cup of Earl Grey tea, and natural light streaming in. Bonus points if it\'s raining outside.',
    'about.touch.time': 'Reading Time',
    'about.touch.time.text': 'Late evenings when the world is quiet, or lazy Sunday mornings when I can lose myself in a story for hours without interruption.',
    'about.touch.aesthetic': 'Book Aesthetic',
    'about.touch.aesthetic.text': 'Vintage hardcovers with gilded edges, celestial cover designs, and that perfect combination of beautiful typography and atmospheric illustrations.',
    'about.touch.pairing': 'Perfect Pairing',
    'about.touch.pairing.text': 'A good book deserves a good beverage. I\'m a tea enthusiast with a collection of over 30 varieties, each carefully matched to different reading moods.',
    'about.touch.soundtrack': 'Reading Soundtrack',
    'about.touch.soundtrack.text': 'Instrumental music, lo-fi beats, or complete silence depending on the book. For fantasy epics, I love cinematic soundtracks that enhance the atmosphere.',
    'about.touch.community': 'Book Community',
    'about.touch.community.text': 'Connecting with fellow readers is one of my greatest joys. I love discussing plot twists, sharing recommendations, and celebrating our mutual love of stories.',
    'about.cta.title': 'Let\'s Connect',
    'about.cta.text': 'I\'d love to hear from you! Whether you want to discuss your latest read, share a book recommendation, or just chat about all things literary, I\'m always excited to connect with fellow book lovers.',
    'about.cta.btn.contact': 'Get in Touch',
    'about.cta.btn.reviews': 'Read My Reviews',
    'about.cta.social': 'Follow my reading journey on social media:',
    
    // Contact Page
    'contact.hero.title': 'Let\'s Connect',
    'contact.hero.intro': 'I\'d love to hear from you! Whether you want to discuss your latest read, share a book recommendation, ask about collaborations, or just chat about all things literary, feel free to reach out. I read every message and do my best to respond within 48 hours.',
    'contact.reason.recommendations': 'Book Recommendations',
    'contact.reason.collaboration': 'Collaboration Inquiries',
    'contact.reason.questions': 'General Questions',
    'contact.reason.reviews': 'Review Requests',
    'contact.form.title': 'Send Me a Message',
    'contact.form.subtitle': 'Fill out the form below and I\'ll get back to you as soon as possible. All fields marked with an asterisk (*) are required.',
    'contact.form.name': 'Name',
    'contact.form.email': 'Email',
    'contact.form.topic': 'Topic',
    'contact.form.topic.placeholder': 'Select a topic...',
    'contact.form.message': 'Message',
    'contact.form.privacy': 'I use your name, email and message only to reply to you.',
    'contact.form.name.placeholder': 'Your name',
    'contact.form.email.placeholder': 'your.email@example.com',
    'contact.form.message.placeholder': 'Tell me what\'s on your mind...',
    'contact.form.btn': 'Send Message',
    'contact.info.title': 'Other Ways to Connect',
    'contact.info.text': 'Prefer social media? You can also find me on these platforms where I share daily bookish content, reading updates, and connect with the book community.',
    'contact.response.title': 'Response Time',
    'contact.response.text': 'I typically respond to messages within 48 hours. If you don\'t hear back from me within that timeframe, please check your spam folder or try reaching out via social media.',
    'contact.collab.title': 'Collaboration Guidelines',
    'contact.collab.text': 'I\'m always open to collaborating with authors, publishers, and fellow book lovers. Please include details about your project or proposal in your message, and I\'ll get back to you with my availability and rates.',
    'contact.faq.title': 'Frequently Asked Questions',
    'contact.faq.q1': 'Do you accept review copies?',
    'contact.faq.a1': 'Yes! I\'m always interested in discovering new books. Please reach out with details about the book, publication date, and any specific requirements. I prioritize books that align with my favorite genres and reading interests.',
    'contact.faq.q2': 'How long does it take to review a book?',
    'contact.faq.a2': 'Typically 2-4 weeks from the time I receive the book, depending on my current reading schedule and the book\'s length. I\'ll provide a more specific timeline when we discuss the review.',
    'contact.faq.q3': 'Can I guest post on your blog?',
    'contact.faq.a3': 'I occasionally feature guest posts from fellow book lovers and authors. Send me your pitch with a brief outline of your proposed topic, and I\'ll let you know if it\'s a good fit for my audience.',
    'contact.faq.q4': 'Do you offer book coaching or editing services?',
    'contact.faq.a4': 'While I focus primarily on reviewing and recommending books, I\'m happy to discuss potential collaborations. Reach out with details about what you\'re looking for, and we can explore possibilities.',
    
    // Accessibility
    'aria.toggle.nav': 'Toggle navigation menu',
    'aria.close.modal': 'Close newsletter signup modal',
    'aria.follow.instagram': 'Follow Chikielau on Instagram',
    'aria.follow.instagram.club': 'Follow Book Club Extravaganza on Instagram',
    'social.club.label': 'Book Club Extravaganza on Instagram',
    'aria.follow.tiktok': 'Follow Chikielau on TikTok',
    'aria.follow.goodreads': 'Follow Chikielau on Goodreads',

    // Event page
    'event.hero.statement': 'More than 300 attendees, 22 authors and over 10 local businesses came together at Studio 1756 in Santurce, Puerto Rico.',
    'event.detail.date.label': 'Date',
    'event.detail.date.value': 'April 19, 2026',
    'event.detail.time.label': 'Time',
    'event.detail.time.value': '1:00 pm to 5:00 pm',
    'event.detail.place.label': 'Place',
    'event.detail.place.value': 'Studio 1756, 1756 Ave. Fernández Juncos, San Juan, Puerto Rico 00909',
    'event.cta.title': 'See more from the event on Instagram',
    'event.cta.text': 'Follow @chikielau on Instagram, or join the newsletter to get news by email.',
    'event.cta.instagram': 'Follow on Instagram',
    'event.posts.link': 'Instagram post {n}',
    'event.cta.newsletter': 'Join the newsletter',
    'event.story.p1': 'The Book Club Extravaganza grew into a fair celebrating Puerto Rican literature. Local bookstores, book-related businesses and coffee stands filled the room with tables of books, stickers, prints, crocheted plush and handmade goods.',
    'event.story.p2': 'We created a space where Puerto Rican authors and content creators presented their work to the audience. Throughout the event, people took the microphone to speak to a seated audience, some holding up books. At the tables, attendees browsed, talked with the people sitting there and had books signed.',
    'event.teaser.link': 'See the photos',
    'event.teaser.all': 'See all events',
    'events.index.title': 'Events',
    'events.index.intro': 'Gatherings where readers meet Puerto Rican authors, local bookstores and book-related businesses. Each event has its own page with photos.',
    'events.index.extravaganza.date': 'April to July 2026',
    'events.index.extravaganza.text': 'A fair celebrating Puerto Rican literature at Studio 1756 in Santurce, with more than 300 attendees, 22 authors and over 10 local businesses. It continued with another event in June and a joint book club event at a park in front of the beach in July.',
    'events.index.follow': 'Follow @chikielau on Instagram to hear about the next event.',
    'nav.bookclubs': 'Book clubs',
    'clubs.title': 'Join the Book Club Extravaganza',
    'clubs.statement': 'Every month we read, meet and talk about books, in person and online. Readers from Puerto Rico or other countries can join virtually and be part of the community.',
    'clubs.proof': 'More than 80 readers and five sections, so there is a place for every kind of reader.',
    'clubs.btn.join': 'How to join',
    'clubs.photos.title': 'Our meetings',
    'clubs.sections.title': 'Pick your section',
    'clubs.s1.tag': 'Our home shelf.',
    'clubs.s1.text': 'We read Puerto Rican authors and talk about their books with the same excitement as any bestseller. This is where local writing gets the spotlight it deserves.',
    'clubs.s2.tag': 'Pack a book, skip the flight.',
    'clubs.s2.text': 'A reading trip around the world. Each book takes us somewhere new, across genres and in both English and Spanish, so your passport gets a stamp for every story.',
    'clubs.s3.tag': 'English only, all the way.',
    'clubs.s3.text': 'A section for readers who want to read, talk and laugh in English. We read authors from the US, Canada and the UK. Pull up a chair and bring your boldest opinions and your favorite quotes.',
    'clubs.s4.tag': 'Lights down, pages turning.',
    'clubs.s4.text': 'Dark literature for readers who like their stories shadowy, unsettling and hard to put down. We dig into the twists, the villains and the endings that stay with you.',
    'clubs.s5.tag': 'Not for the faint of heart.',
    'clubs.s5.text': 'Dark, monster and smut romance, with all the chaos that comes with it. Big feelings, wild twists and monsters worth swooning over.',
    'clubs.lang.both': 'English and Spanish',
    'clubs.lang.english': 'English only',
    'clubs.adults': 'For adult readers',
    'clubs.why.title': 'Why join',
    'clubs.why1.title': 'Read together',
    'clubs.why1.text': 'One book at a time, with people who want to talk about it.',
    'clubs.why2.title': 'Meet authors',
    'clubs.why2.text': 'We have met authors and joined their book presentations.',
    'clubs.why3.title': 'More than reading',
    'clubs.why3.text': 'Movie outings, themed events and even a cooking session.',
    'clubs.join.title': 'How to join',
    'clubs.step1.title': 'Pick a section',
    'clubs.step1.text': 'Choose the genre and language that fit your reading.',
    'clubs.step2.title': 'Visit the club on Instagram',
    'clubs.step2.text': 'The joining instructions are on the club Instagram.',
    'clubs.step3.title': 'Come to the next meeting',
    'clubs.step3.text': 'We meet every month, in person and online.',
    'clubs.join.btn': 'Go to the club Instagram',
    'clubs.alt.01': 'Five readers pose at a café entrance, holding copies of the book they read together.',
    'clubs.alt.02': 'A big group of readers squeeze into a selfie in a bright entrance hall.',
    'clubs.alt.03': 'A group of readers smile for a selfie in front of a logo on the wall.',
    'clubs.alt.04': 'Readers take a selfie in a dark cinema before a movie.',
    'clubs.alt.05': 'Hands hold matching bookmarks up in the air.',
    'clubs.alt.06': 'Readers hold their bookmarks together in a circle.',
    'clubs.alt.07': 'A crowd of readers hold up bookmarks in a selfie at a cinema entrance on a rainy day.',
    'clubs.alt.08': 'A large group of readers stand together in a room with flower wallpaper and a chandelier.',
    'clubs.alt.09': 'Two readers pose with a photo prop that reads Keep the Flame.',
    'clubs.alt.10': 'A reader and a man pose with a copy of the book La tribu del huracán on a waterfront terrace.',
    'clubs.alt.11': 'A group of readers gather at long tables on a sunny waterfront terrace.',
    'clubs.alt.12': 'Seven readers sit around a table in a pink café, holding copies of the book of the month, with Christmas decorations behind them.',
    'clubs.alt.13': 'Two readers take a selfie holding a book with a pink-haired character on the cover.',
    'clubs.alt.14': 'Seven readers pose with copies of a new novel in front of a banner at a book presentation.',
    'clubs.alt.15': 'Two women pose with a copy of the novel in front of a banner at a book presentation.',
    'clubs.alt.16': 'Two women pose together in a pastel shop, one holding the novel.',
    'clubs.alt.17': 'Three women smile in a selfie, one holding the novel.',
    'clubs.alt.18': 'Four women pose in front of a wall covered in yellow sticky notes.',
    'clubs.alt.19': 'A black T-shirt and a hardcover Fourth Wing cookbook on a glass table.',
    'clubs.alt.20': 'Readers in aprons cook together around a kitchen table.',
    'clubs.alt.21': 'A group of readers in aprons cheer and pose together after cooking.',
    'clubs.alt.22': 'Two readers in aprons hold up the Fourth Wing cookbook.',
    'event.removal.text': 'Is your photo on this page and you want it removed?',
    'event.lightbox.label': 'Photo viewer',
    'event.lightbox.prev': 'Previous photo',
    'event.lightbox.next': 'Next photo',
    'event.lightbox.close': 'Close photo',
    'event.gallery.mic.title': 'At the microphone',
    'event.gallery.tables.title': 'At the tables',
    'event.gallery.room.title': 'Around the room',
    'event.gallery.april.title': 'April 2026',
    'event.gallery.june.title': 'June 2026',
    'event.gallery.july.title': 'July 2026',
    'event.gallery.july.note': 'A joint event between two book clubs, who talked about two Puerto Rican books together with the authors. We gathered at a park in front of the beach, and it was blissful and fun.',
    'event.note.caption': 'A handwritten note thanking Chikielau and the crew.',
    'event.alt.hero': 'A group of people in matching black Book Club T-shirts and lanyards pose together, two of them kneeling in front.',
    'event.alt.mic1': 'A woman in a navy and pink floral dress laughs while speaking into a microphone.',
    'event.alt.mic2': 'A man with glasses holds up a book while speaking into a microphone.',
    'event.alt.mic3': 'A woman in a floral dress speaks into a microphone while seated attendees film with their phones.',
    'event.alt.mic4': 'A man in a black shirt holds a red book in one hand and a microphone in the other.',
    'event.alt.mic5': 'A man in a denim jacket and red glasses speaks into a microphone with one hand raised.',
    'event.alt.table1': 'A woman with glasses smiles behind a table of stacked books and a name card.',
    'event.alt.table2': 'A vendor with purple hair sits behind a table of stickers, charms and prints.',
    'event.alt.table3': 'A smiling man with a beard sits behind a table of stacked books and a card reader.',
    'event.alt.table4': 'A woman smiles behind a table of crocheted plush figures.',
    'event.alt.table5': 'A person with long blond hair signs a book with a blue pen.',
    'event.alt.room1': 'A group of people crowd together for a selfie, one wearing a black shirt with a gold Chikielau logo.',
    'event.alt.room2': 'Attendees browse and talk at a table covered with books and magazines.',
    'event.alt.room3': 'A man and a woman laugh together next to a table of colorful stationery and small toys.',
    'event.alt.room4': 'Attendees sit at tables, seen from behind, in a bright room.',
    'event.alt.room5': 'Two women and a man in a baseball cap stand close together and smile.',
    'event.alt.june': 'Collage titled Evento Junio with four photos: attendees applauding, two women speaking into microphones, and an author smiling behind a table of books.',
    'event.alt.july': 'Collage titled Evento Julio with four photos from a beachside event: a group posing by the ocean, two conversations at a table with books, and a group photo around the table.',
    'event.alt.note': 'Handwritten note on top of postcards that reads “Gracias Chickielau y el crew, los lectores & Booktokers”, signed ER Landron.'
  },
  
  es: {
    // Navigation
    'nav.home': 'Inicio',
    'nav.blog': 'Blog',
    'nav.about': 'Acerca de',
    'nav.events': 'Eventos',
    'nav.shop': 'Tienda',
    'nav.contact': 'Contacto',
    
    // Hero Section
    'hero.title': 'Donde los Libros Encuentran las Estrellas',
    'hero.tagline': 'Momentos de lectura y eventos de clubes de lectura desde Puerto Rico',
    'hero.intro': 'Bienvenido a mi rincón del universo literario. Ven a conocer a lectores y autores puertorriqueños en nuestros eventos de clubes de lectura, y sigue mi día a día de libros en Instagram.',
    'hero.btn.events': 'Ver los eventos',
    'hero.btn.club': 'Únete al club de lectura',
    'home.meet.text': 'Soy una lectora en Puerto Rico que comparte opiniones honestas sobre los libros que ama, desde la fantasía y el romance hasta la ficción histórica y literaria. También dirijo el Book Club Extravaganza, un club mensual donde los lectores se reúnen, en persona y en línea.',
    'home.meet.about': 'Lee mi historia',
    'home.meet.club': 'Únete al club de lectura',
    'home.alt.hero': 'Chikielau con sombrero negro y una blusa de estrellas y lunas, alcanzando un libro en un estante.',
    'home.alt.meet': 'Chikielau sonríe en una librería con dos libros en las manos.',
    
    // Featured Posts Section
    
    // Instagram Section
    'instagram.title': 'Sigue Mi Viaje de Lectura',
    'instagram.subtitle': 'Únete a mí en Instagram para contenido diario de libros, fotos estéticas y momentos detrás de escena',
    'instagram.btn.follow': 'Seguir en Instagram',
    
    // Footer
    'footer.newsletter.title': 'Únete a Mi Club de Lectura',
    'footer.newsletter.text': '¡Recibe recomendaciones semanales de libros y contenido exclusivo en tu bandeja de entrada!',
    'footer.newsletter.placeholder': 'Tu dirección de correo',
    'footer.newsletter.btn': 'Suscribirse',
    'newsletter.archive': 'Ver Boletines Anteriores',
    'footer.social.title': 'Sígueme',
    'footer.copyright': '© 2026 Chikielau. Todos los derechos reservados.',
    
    // 404 Page
    'error.404.title': '404',
    'error.404.message': 'Esta página se ha perdido más allá de las estrellas. Volvamos a constelaciones conocidas.',
    'error.404.btn': 'Volver al Inicio',
    'blog.search.placeholder': 'Buscar reseñas...',
    
    // Modal
    'modal.title': 'Únete al Club de Lectura',
    'modal.description': '¡Recibe recomendaciones semanales de libros y contenido exclusivo directamente en tu bandeja de entrada!',
    'modal.btn.subscribe': 'Suscribirse',
    
    // Form Messages
    'form.error.required': 'Este campo es obligatorio',
    'form.error.email': 'Por favor ingresa una dirección de correo válida',
    'form.success': '¡Gracias! Tu mensaje ha sido enviado exitosamente.',
    'form.sending': 'Enviando...',
    'form.error.server': 'Lo sentimos, hubo un error al enviar tu mensaje. Por favor intenta de nuevo.',
    'form.error.network': 'Error de red. Por favor verifica tu conexión e intenta de nuevo.',
    
    // Coming Soon
    'comingsoon.title': 'Próximamente',
    'comingsoon.shop': 'Mercancía de libros curada y recomendaciones exclusivas se lanzarán pronto. Vuelve para tesoros cósmicos.',
    
    // About Page
    'about.hero.title': 'Hola, soy Chikielau',
    'about.hero.intro': 'Bienvenido a mi rincón celestial de internet donde la oscuridad se encuentra con la luz dorada. Soy una apasionada amante de los libros, lectora y tu guía a través del mundo mágico de la literatura.',
    'about.hero.tagline': 'Exploremos el universo una página a la vez',
    'about.alt.hero': 'Chikielau sonríe con una blusa estampada de soles, frente a un mural de colores pastel.',
    'about.story.title': 'Mi Historia',
    'about.story.p1': 'Mi historia de amor con los libros comenzó en la infancia, acurrucada en la biblioteca de mi madre rodeada del aroma del papel viejo y el susurro de las páginas al pasar. Ese espacio mágico, con sus estantes imponentes y la luz dorada de la tarde, se convirtió en mi santuario, un lugar donde podía viajar a mundos distantes, conocer personajes inolvidables y descubrir verdades sobre mí misma.',
    'about.story.p2': 'Años después, creé Chikielau como una forma de compartir esa misma magia con otros amantes de los libros. El nombre en sí es un reflejo de mi viaje, una mezcla de fantasía y asombro, muy parecido a las historias que más aprecio. Aquí combino mi pasión por la literatura con mi amor por la estética celestial, creando un espacio que se siente atemporal y encantador.',
    'about.story.p3': 'Lo que comenzó como un diario de lectura personal ha florecido en una comunidad de almas afines que creen que los libros tienen el poder de transformarnos. A través de opiniones honestas, recomendaciones reflexivas y conversaciones genuinas sobre las historias que nos conmueven, espero ayudarte a descubrir tu próximo libro favorito.',
    'about.story.p4': 'Cuando no estoy leyendo (¡lo cual es raro!), me encontrarás tomando cafés en coffee shops y librerias acogedores, buscando libros que verdaderamente capturen mi atención, fotografiando hermosas portadas de libros o momentos "bookish" para mis redes sociales. Creo que leer no es solo un pasatiempo, es una forma de vida, una forma de autocuidado y un puente que nos conecta a todos.',
    'about.stats.summary': 'Más de 150 libros leídos este año, una calificación promedio de 4.2, 12 géneros favoritos y más de 500 libros esperando en mi lista de pendientes.',
    'about.purpose.title': 'Mi Propósito',
    'about.purpose.statement': 'Quiero hacer de la lectura un lugar al que quieras volver.',
    'about.purpose.honest.title': 'Opiniones honestas',
    'about.purpose.honest.text': 'Cuando hablo de un libro, digo lo que funcionó para mí y lo que no.',
    'about.purpose.mood.title': 'Libros para cada ánimo',
    'about.purpose.mood.text': 'Fantasía, romance, ficción histórica y literaria, para que elijas según lo que te apetece leer.',
    'about.purpose.together.title': 'Leer en compañía',
    'about.purpose.together.text': 'Sígueme en Instagram, TikTok y Goodreads, y encuéntrame en eventos de club de lectura.',
    'about.events.title': 'Mis Eventos',
    'about.events.intro': 'Organicé mi primer evento en abril como un agradecimiento a la comunidad lectora. Las lectoras y los lectores que me siguen, comentan y comparten lo que aman le dieron vida a este espacio, y quise agradecerles en persona. Lo que nació como un gesto de gratitud ha crecido hasta convertirse en encuentros donde los lectores conocen a los autores puertorriqueños detrás de los libros que aman.',
    'about.events.intro2': 'El 19 de abril de 2026, Studio 1756, en Santurce, reunió a más de 300 asistentes, 22 autores y más de 10 negocios locales. Hubo quienes tomaron el micrófono, recorrieron mesas con libros, impresiones y artículos hechos a mano, y firmaron sus libros.',
    'about.events.july.title': 'Julio 2026',
    'about.events.july.text': 'Un evento conjunto entre dos clubes de lectura, que conversaron sobre dos libros puertorriqueños junto a los autores, en un parque frente a la playa.',
    'about.events.june.title': 'Junio 2026',
    'about.events.june.text': 'Otro encuentro con lectores y autores, con personas tomando el micrófono y libros en exhibición.',
    'about.events.latest.title': '19 de abril de 2026: Book Club Extravaganza',
    'about.events.latest.text': 'En Studio 1756, en Santurce, se reunieron más de 300 asistentes, 22 autores y más de 10 negocios locales.',
    'about.events.grew.title': 'Cómo creció',
    'about.events.grew.text': 'La feria de abril comenzó como un agradecimiento a la comunidad y se convirtió en una celebración de la literatura puertorriqueña, con librerías locales, negocios relacionados con los libros y puestos de café junto a los autores y creadores de contenido. Los encuentros continuaron: en junio hubo otro evento, y en julio llegó un evento conjunto entre dos clubes de lectura, que conversaron sobre dos libros puertorriqueños junto a los autores en un parque frente a la playa.',
    'theme.light': 'Claro',
    'theme.dark': 'Oscuro',
    'footer.privacy': 'Privacidad y cookies',
    'footer.terms': 'Términos de uso',
    'footer.accessibility': 'Accesibilidad',
    'skip.link': 'Saltar al contenido principal',
    'review.disclosure': 'Algunos de los libros que reseño me los enviaron gratis y otros los compré yo. No me pagaron por estas reseñas y mis opiniones son mías.',
    'review.disclosure.link': 'Leer la divulgación',
    'form.newsletter.success': '¡Revisa tu correo para confirmar tu suscripción!',
    'form.error.rate': 'Demasiados intentos. Por favor intenta más tarde.',
    'form.error.invalid': 'Por favor revisa el formulario e intenta de nuevo.',
    'form.error.unavailable': 'El servicio no está disponible por ahora. Por favor intenta de nuevo pronto.',
    'aria.theme.toggle': 'Cambiar entre modo claro y oscuro',
    'aria.back.top': 'Volver arriba',
    'share.copy': 'Copiar enlace',
    'share.share': 'Compartir',
    'share.copied': '¡Enlace copiado!',
    'post.readtime': '· {mins} min de lectura',
    'reading.challenge': 'Reto de lectura {year}',
    'reading.books': '{read} de {goal} libros ({pct}%)',
    'reading.complete': '{progress}% completado',
    'instagram.loading': 'Cargando publicaciones de Instagram...',
    'instagram.error': 'No se pudieron cargar las publicaciones de Instagram',
    'instagram.empty': 'No hay publicaciones disponibles',
    'instagram.visit': 'Visitar Instagram',
    'newsletter.page.title': 'El boletín de Chikielau',
    'newsletter.page.text': 'Nuevas reseñas, recomendaciones de lectura y algún descubrimiento literario, directo a tu correo.',
    'newsletter.page.note': 'Primero recibirás un correo de confirmación y puedes cancelar la suscripción en cualquier momento.',
    'instagram.post.view': 'Ver publicación de Instagram: {caption}',
    'instagram.post.alt': 'Publicación de Instagram',
    'blog.title': 'Reseñas de Libros',
    'blog.subtitle': 'Sumérgete en mi colección cósmica de reseñas de libros. Desde ficción contemporánea hasta fantasía épica, descubre calificaciones honestas, análisis reflexivos y recomendaciones que brillan como las estrellas.',
    'blog.filter.all': 'Todas',
    'blog.filter.label': 'Filtrar reseñas por género',
    'blog.search.label': 'Buscar reseñas de libros',
    'blog.status.all': 'Mostrando las {total} reseñas',
    'blog.status.some': 'Mostrando {shown} de {total} reseñas',
    'blog.status.none': 'Ninguna reseña coincide. Prueba otro género o una búsqueda distinta.',
    'about.collabs.title': 'Colaboraciones',
    'about.collabs.thanks': 'Gracias a los autores, como Anjanette Delgado, a editoriales comerciales como Penguin Random House, a negocios del mundo del libro, negocios locales, bibliotecas y empresas (entre ellas Sally Hansen, a través de una agencia) que han confiado en mí y en mi contenido como Chikielau. Estoy agradecida por cada oportunidad de colaborar con ustedes. Cada colaboración ha sido una experiencia muy especial que me ha ayudado a crecer y a seguir compartiendo mi pasión por la literatura con esta hermosa comunidad.',
    'about.collabs.alt1': 'Taza de vidrio con café y un diseño de fénix, de una colaboración de reseña con Cenizas de Papel Bookstore.',
    'about.collabs.alt2': 'Una mujer sonriente con una canasta de regalos para lectores de la colaboración con Cenizas de Papel Bookstore.',
    'about.collabs.alt3': 'Un sobre amarillo acolchado frente a un librero, con el texto Book Mail, de la colaboración con Paws_Pages_.',
    'about.collabs.alt4': 'Gráfico de reseña del libro Las Bichotas de Anjanette Delgado, con 5 de 5 estrellas.',
    'about.collabs.alt5': 'Una mujer asomándose sobre una bolsa de mercancía para lectores de Booky Lovers Shop.',
    'about.collabs.alt6': 'Una mujer sonriente con audífonos que sostiene una caja de prensa de Sally Hansen con productos para uñas.',
    'about.collabs.socials': 'Chikielau en redes sociales',
    'about.collabs.intro': 'Aquí puedes ver algunas de mis experiencias. Para ver más de mis colaboraciones, visita mis redes sociales.',
    'about.collabs.item': 'Colaboración {n}',
    'about.collabs.view': 'Ver en Instagram',
    'about.collabs.note': 'Mi forma de tratar los libros gratis y los patrocinios está en los',
    'about.collabs.watch': 'Ver aquí',
    'about.collabs.close': 'Cerrar',
    'about.collabs.embedNote': 'Esta publicación se carga desde Instagram.',
    'about.collabs.openIg': 'Abrir en Instagram',
    'about.collabs.privacy': 'Al pulsar una imagen, su publicación se carga desde Instagram, que puede ver tu dirección IP y guardar cookies. No se carga nada de Instagram hasta que pulses una.',
    'about.touches.title': 'Algunas de Mis Cosas Favoritas',
    'about.touch.spot': 'Lugar de Lectura',
    'about.touch.spot.text': 'Un sillón de terciopelo junto a la ventana con una manta suave, una taza de té Earl Grey y luz natural entrando. Puntos extra si está lloviendo afuera.',
    'about.touch.time': 'Hora de Lectura',
    'about.touch.time.text': 'Noches tardías cuando el mundo está tranquilo, o mañanas perezosas de domingo cuando puedo perderme en una historia durante horas sin interrupción.',
    'about.touch.aesthetic': 'Estética de Libros',
    'about.touch.aesthetic.text': 'Libros de tapa dura vintage con bordes dorados, diseños de portada celestiales y esa combinación perfecta de tipografía hermosa e ilustraciones atmosféricas.',
    'about.touch.pairing': 'Maridaje Perfecto',
    'about.touch.pairing.text': 'Un buen libro merece una buena bebida. Soy una entusiasta del té con una colección de más de 30 variedades, cada una cuidadosamente combinada con diferentes estados de ánimo de lectura.',
    'about.touch.soundtrack': 'Banda Sonora de Lectura',
    'about.touch.soundtrack.text': 'Música instrumental, ritmos lo-fi o silencio completo dependiendo del libro. Para épicas de fantasía, amo las bandas sonoras cinematográficas que realzan la atmósfera.',
    'about.touch.community': 'Comunidad de Libros',
    'about.touch.community.text': 'Conectar con otros lectores es una de mis mayores alegrías. Me encanta discutir giros de trama, compartir recomendaciones y celebrar nuestro amor mutuo por las historias.',
    'about.cta.title': 'Conectemos',
    'about.cta.text': '¡Me encantaría saber de ti! Ya sea que quieras discutir tu última lectura, compartir una recomendación de libro o simplemente charlar sobre todo lo literario, siempre estoy emocionada de conectar con otros amantes de los libros.',
    'about.cta.btn.contact': 'Ponte en Contacto',
    'about.cta.btn.reviews': 'Lee Mis Reseñas',
    'about.cta.social': 'Sigue mi viaje de lectura en redes sociales:',
    
    // Contact Page
    'contact.hero.title': 'Conectemos',
    'contact.hero.intro': '¡Me encantaría saber de ti! Ya sea que quieras discutir tu última lectura, compartir una recomendación de libro, preguntar sobre colaboraciones o simplemente charlar sobre todo lo literario, no dudes en contactarme. Leo cada mensaje y hago mi mejor esfuerzo para responder dentro de 48 horas.',
    'contact.reason.recommendations': 'Recomendaciones de Libros',
    'contact.reason.collaboration': 'Consultas de Colaboración',
    'contact.reason.questions': 'Preguntas Generales',
    'contact.reason.reviews': 'Solicitudes de Reseñas',
    'contact.form.title': 'Envíame un Mensaje',
    'contact.form.subtitle': 'Completa el formulario a continuación y te responderé lo antes posible. Todos los campos marcados con asterisco (*) son obligatorios.',
    'contact.form.name': 'Nombre',
    'contact.form.email': 'Correo Electrónico',
    'contact.form.topic': 'Tema',
    'contact.form.topic.placeholder': 'Selecciona un tema...',
    'contact.form.message': 'Mensaje',
    'contact.form.privacy': 'Uso tu nombre, correo y mensaje solo para responderte.',
    'contact.form.name.placeholder': 'Tu nombre',
    'contact.form.email.placeholder': 'tu.correo@ejemplo.com',
    'contact.form.message.placeholder': 'Cuéntame qué tienes en mente...',
    'contact.form.btn': 'Enviar Mensaje',
    'contact.info.title': 'Otras Formas de Conectar',
    'contact.info.text': '¿Prefieres las redes sociales? También puedes encontrarme en estas plataformas donde comparto contenido diario sobre libros, actualizaciones de lectura y conecto con la comunidad de lectores.',
    'contact.response.title': 'Tiempo de Respuesta',
    'contact.response.text': 'Normalmente respondo a los mensajes dentro de 48 horas. Si no recibes respuesta en ese plazo, por favor revisa tu carpeta de spam o intenta contactarme a través de redes sociales.',
    'contact.collab.title': 'Pautas de Colaboración',
    'contact.collab.text': 'Siempre estoy abierta a colaborar con autores, editoriales y otros amantes de los libros. Por favor incluye detalles sobre tu proyecto o propuesta en tu mensaje, y te responderé con mi disponibilidad y tarifas.',
    'contact.faq.title': 'Preguntas Frecuentes',
    'contact.faq.q1': '¿Aceptas copias de reseña?',
    'contact.faq.a1': '¡Sí! Siempre estoy interesada en descubrir nuevos libros. Por favor contáctame con detalles sobre el libro, fecha de publicación y cualquier requisito específico. Priorizo libros que se alineen con mis géneros favoritos e intereses de lectura.',
    'contact.faq.q2': '¿Cuánto tiempo toma reseñar un libro?',
    'contact.faq.a2': 'Típicamente de 2 a 4 semanas desde que recibo el libro, dependiendo de mi calendario de lectura actual y la extensión del libro. Proporcionaré un cronograma más específico cuando discutamos la reseña.',
    'contact.faq.q3': '¿Puedo publicar como invitado en tu blog?',
    'contact.faq.a3': 'Ocasionalmente presento publicaciones de invitados de otros amantes de los libros y autores. Envíame tu propuesta con un breve resumen de tu tema propuesto, y te haré saber si es adecuado para mi audiencia.',
    'contact.faq.q4': '¿Ofreces servicios de coaching o edición de libros?',
    'contact.faq.a4': 'Aunque me enfoco principalmente en reseñar y recomendar libros, estoy feliz de discutir posibles colaboraciones. Contáctame con detalles sobre lo que buscas, y podemos explorar posibilidades.',
    
    // Accessibility
    'aria.toggle.nav': 'Alternar menú de navegación',
    'aria.close.modal': 'Cerrar modal de suscripción al boletín',
    'aria.follow.instagram': 'Seguir a Chikielau en Instagram',
    'aria.follow.instagram.club': 'Seguir a Book Club Extravaganza en Instagram',
    'social.club.label': 'Book Club Extravaganza en Instagram',
    'aria.follow.tiktok': 'Seguir a Chikielau en TikTok',
    'aria.follow.goodreads': 'Seguir a Chikielau en Goodreads',

    // Event page
    'event.hero.statement': 'Más de 300 asistentes, 22 autores y más de 10 negocios locales se reunieron en Studio 1756, en Santurce, Puerto Rico.',
    'event.detail.date.label': 'Fecha',
    'event.detail.date.value': '19 de abril de 2026',
    'event.detail.time.label': 'Hora',
    'event.detail.time.value': '1:00 p. m. a 5:00 p. m.',
    'event.detail.place.label': 'Lugar',
    'event.detail.place.value': 'Studio 1756, 1756 Ave. Fernández Juncos, San Juan, Puerto Rico 00909',
    'event.cta.title': 'Ver más del evento en Instagram',
    'event.cta.text': 'Sigue a @chikielau en Instagram, o únete al boletín para recibir novedades por correo.',
    'event.cta.instagram': 'Seguir en Instagram',
    'event.posts.link': 'Publicación de Instagram {n}',
    'event.cta.newsletter': 'Unirme al boletín',
    'event.story.p1': 'El Book Club Extravaganza se convirtió en una feria que celebró la literatura puertorriqueña. Librerías locales, negocios relacionados con los libros y puestos de café llenaron el salón con mesas de libros, calcomanías, láminas, peluches tejidos a crochet y artículos hechos a mano.',
    'event.story.p2': 'Creamos un espacio donde autores puertorriqueños y creadores de contenido presentaron su trabajo ante la audiencia. A lo largo del evento, varias personas tomaron el micrófono para hablarle al público sentado, algunas mostrando libros. En las mesas, los asistentes miraron, conversaron con las personas sentadas allí y se firmaron libros.',
    'event.teaser.link': 'Ver las fotos',
    'event.teaser.all': 'Ver todos los eventos',
    'events.index.title': 'Eventos',
    'events.index.intro': 'Encuentros donde los lectores conocen a autores puertorriqueños, librerías locales y negocios relacionados con los libros. Cada evento tiene su propia página con fotos.',
    'events.index.extravaganza.date': 'De abril a julio de 2026',
    'events.index.extravaganza.text': 'Una feria que celebró la literatura puertorriqueña en Studio 1756, en Santurce, con más de 300 asistentes, 22 autores y más de 10 negocios locales. Continuó con otro evento en junio y un evento conjunto de clubes de lectura en un parque frente a la playa en julio.',
    'events.index.follow': 'Sigue a @chikielau en Instagram para enterarte del próximo evento.',
    'nav.bookclubs': 'Clubes de lectura',
    'clubs.title': 'Únete al Book Club Extravaganza',
    'clubs.statement': 'Cada mes leemos, nos reunimos y conversamos sobre libros, en persona y en línea. Lectores de Puerto Rico u otros países pueden unirse de forma virtual y ser parte de la comunidad.',
    'clubs.proof': 'Más de 80 lectores y cinco secciones, para que haya un lugar para cada tipo de lector.',
    'clubs.btn.join': 'Cómo unirte',
    'clubs.photos.title': 'Nuestras reuniones',
    'clubs.sections.title': 'Elige tu sección',
    'clubs.s1.tag': 'Nuestro estante de casa.',
    'clubs.s1.text': 'Leemos autores puertorriqueños y hablamos de sus libros con la misma emoción que de cualquier éxito de ventas. Aquí la literatura local recibe el protagonismo que merece.',
    'clubs.s2.tag': 'Empaca un libro, olvida el vuelo.',
    'clubs.s2.text': 'Un viaje de lectura por el mundo. Cada libro nos lleva a un lugar nuevo, de distintos géneros y en inglés y en español, para que tu pasaporte reciba un sello por cada historia.',
    'clubs.s3.tag': 'Todo en inglés.',
    'clubs.s3.text': 'Una sección para quienes quieren leer, conversar y reírse en inglés. Leemos autores de Estados Unidos, Canadá y el Reino Unido. Acerca una silla y trae tus opiniones más atrevidas y tus citas favoritas.',
    'clubs.s4.tag': 'Luces bajas, páginas que pasan.',
    'clubs.s4.text': 'Literatura oscura para quienes disfrutan las historias sombrías, inquietantes y difíciles de soltar. Exploramos los giros, los villanos y los finales que se quedan contigo.',
    'clubs.s5.tag': 'No apto para corazones débiles.',
    'clubs.s5.text': 'Romance oscuro, de monstruos y smut, con todo el caos que eso trae. Emociones intensas, giros salvajes y monstruos por los que vale la pena suspirar.',
    'clubs.lang.both': 'Inglés y español',
    'clubs.lang.english': 'Solo en inglés',
    'clubs.adults': 'Para lectores adultos',
    'clubs.why.title': 'Por qué unirte',
    'clubs.why1.title': 'Leer juntos',
    'clubs.why1.text': 'Un libro a la vez, con personas que quieren conversar sobre él.',
    'clubs.why2.title': 'Conoce autores',
    'clubs.why2.text': 'Hemos conocido autores y asistido a las presentaciones de sus libros.',
    'clubs.why3.title': 'Más que leer',
    'clubs.why3.text': 'Salidas al cine, eventos temáticos e incluso una sesión de cocina.',
    'clubs.join.title': 'Cómo unirte',
    'clubs.step1.title': 'Elige una sección',
    'clubs.step1.text': 'Escoge el género y el idioma que van con tu lectura.',
    'clubs.step2.title': 'Visita el club en Instagram',
    'clubs.step2.text': 'Las instrucciones para unirte están en el Instagram del club.',
    'clubs.step3.title': 'Ven a la próxima reunión',
    'clubs.step3.text': 'Nos reunimos cada mes, en persona y en línea.',
    'clubs.join.btn': 'Ir al Instagram del club',
    'clubs.alt.01': 'Cinco lectores posan en la entrada de un café con los ejemplares del libro que leyeron juntos.',
    'clubs.alt.02': 'Un grupo grande de lectores se aprieta para un selfie en un vestíbulo luminoso.',
    'clubs.alt.03': 'Un grupo de lectores sonríe para un selfie frente a un logo en la pared.',
    'clubs.alt.04': 'Lectores se toman un selfie en un cine oscuro antes de la película.',
    'clubs.alt.05': 'Manos sostienen en alto marcapáginas iguales.',
    'clubs.alt.06': 'Lectores juntan sus marcapáginas en un círculo.',
    'clubs.alt.07': 'Una multitud de lectores sostiene marcapáginas en un selfie a la entrada de un cine en un día de lluvia.',
    'clubs.alt.08': 'Un grupo grande de lectores posa junto en un salón con papel tapiz de flores y una lámpara de araña.',
    'clubs.alt.09': 'Dos lectoras posan con un cartel de foto que dice Keep the Flame.',
    'clubs.alt.10': 'Una lectora y un hombre posan con un ejemplar del libro La tribu del huracán en una terraza frente al mar.',
    'clubs.alt.11': 'Un grupo de lectores se reúne en mesas largas en una terraza soleada frente al mar.',
    'clubs.alt.12': 'Siete lectores se sientan alrededor de una mesa en un café rosa con los ejemplares del libro del mes, con decoración navideña detrás.',
    'clubs.alt.13': 'Dos lectoras se toman un selfie con un libro que tiene en la portada a un personaje de pelo rosa.',
    'clubs.alt.14': 'Siete lectores posan con ejemplares de una novela nueva frente a un pendón en una presentación de libro.',
    'clubs.alt.15': 'Dos mujeres posan con un ejemplar de la novela frente a un pendón en una presentación de libro.',
    'clubs.alt.16': 'Dos mujeres posan juntas en una tienda de colores pastel, una con la novela en la mano.',
    'clubs.alt.17': 'Tres mujeres sonríen en un selfie, una con la novela en la mano.',
    'clubs.alt.18': 'Cuatro mujeres posan frente a una pared cubierta de notas adhesivas amarillas.',
    'clubs.alt.19': 'Una camiseta negra y el libro de cocina de Fourth Wing, de tapa dura, sobre una mesa de vidrio.',
    'clubs.alt.20': 'Lectores con delantales cocinan juntos alrededor de una mesa de cocina.',
    'clubs.alt.21': 'Un grupo de lectores con delantales celebra y posa junto después de cocinar.',
    'clubs.alt.22': 'Dos lectoras con delantales muestran el libro de cocina de Fourth Wing.',
    'event.removal.text': '¿Tu foto aparece en esta página y quieres que se retire?',
    'event.lightbox.label': 'Visor de fotos',
    'event.lightbox.prev': 'Foto anterior',
    'event.lightbox.next': 'Foto siguiente',
    'event.lightbox.close': 'Cerrar foto',
    'event.gallery.mic.title': 'Al micrófono',
    'event.gallery.tables.title': 'En las mesas',
    'event.gallery.room.title': 'Por el salón',
    'event.gallery.april.title': 'Abril 2026',
    'event.gallery.june.title': 'Junio 2026',
    'event.gallery.july.title': 'Julio 2026',
    'event.gallery.july.note': 'Un evento conjunto entre dos clubes de lectura, que conversaron sobre dos libros puertorriqueños junto a los autores. Nos reunimos en un parque frente a la playa, y fue una experiencia placentera y divertida.',
    'event.note.caption': 'Una nota escrita a mano que agradece a Chikielau y al crew.',
    'event.alt.hero': 'Un grupo de personas con camisetas negras iguales de Book Club y cordones de identificación posa junto, dos de ellas arrodilladas al frente.',
    'event.alt.mic1': 'Una mujer con un vestido floral azul marino y rosa se ríe mientras habla por un micrófono.',
    'event.alt.mic2': 'Un hombre con gafas muestra un libro mientras habla por un micrófono.',
    'event.alt.mic3': 'Una mujer con un vestido floral habla por un micrófono mientras asistentes sentados graban con sus teléfonos.',
    'event.alt.mic4': 'Un hombre con camisa negra sostiene un libro rojo en una mano y un micrófono en la otra.',
    'event.alt.mic5': 'Un hombre con chaqueta de mezclilla y gafas rojas habla por un micrófono con una mano en alto.',
    'event.alt.table1': 'Una mujer con gafas sonríe detrás de una mesa con libros apilados y una tarjeta con su nombre.',
    'event.alt.table2': 'Una vendedora con el cabello morado está sentada detrás de una mesa con calcomanías, dijes y láminas.',
    'event.alt.table3': 'Un hombre sonriente con barba está sentado detrás de una mesa con libros apilados y un lector de tarjetas.',
    'event.alt.table4': 'Una mujer sonríe detrás de una mesa con figuras de peluche tejidas a crochet.',
    'event.alt.table5': 'Una persona de cabello largo y rubio firma un libro con un bolígrafo azul.',
    'event.alt.room1': 'Un grupo de personas se junta para una selfie, una de ellas con una camiseta negra con el logo dorado de Chikielau.',
    'event.alt.room2': 'Asistentes miran y conversan en una mesa llena de libros y revistas.',
    'event.alt.room3': 'Un hombre y una mujer se ríen juntos junto a una mesa con papelería de colores y juguetes pequeños.',
    'event.alt.room4': 'Asistentes sentados a las mesas, vistos de espaldas, en un salón luminoso.',
    'event.alt.room5': 'Dos mujeres y un hombre con gorra están juntos y sonríen.',
    'event.alt.june': 'Collage titulado Evento Junio con cuatro fotos: asistentes aplaudiendo, dos mujeres hablando por micrófono y una autora sonriendo detrás de una mesa de libros.',
    'event.alt.july': 'Collage titulado Evento Julio con cuatro fotos de un evento frente al mar: un grupo posando junto al océano, dos conversaciones en una mesa con libros y una foto grupal alrededor de la mesa.',
    'event.alt.note': 'Nota escrita a mano sobre unas postales que dice “Gracias Chickielau y el crew, los lectores & Booktokers”, firmada por ER Landron.'
  }
};

// Language Manager
class LanguageManager {
  constructor() {
    this.currentLang = this.getStoredLanguage() || 'en';
    this.init();
  }
  
  init() {
    this.updatePageLanguage();
    this.attachEventListeners();
  }
  
  getStoredLanguage() {
    try {
      return localStorage.getItem('preferred_language');
    } catch (e) {
      return null;
    }
  }
  
  setStoredLanguage(lang) {
    try {
      localStorage.setItem('preferred_language', lang);
    } catch (e) {
      console.warn('localStorage not available:', e);
    }
  }
  
  switchLanguage(lang) {
    if (lang !== 'en' && lang !== 'es') return;
    
    this.currentLang = lang;
    this.setStoredLanguage(lang);
    this.updatePageLanguage();
    
    // Update HTML lang attribute
    document.documentElement.setAttribute('lang', lang);
  }
  
  translate(key, params = {}) {
    let text = translations[this.currentLang][key] || translations.en[key] || key;
    
    // Replace parameters in translation
    Object.keys(params).forEach(param => {
      text = text.replace(`{${param}}`, params[param]);
    });
    
    return text;
  }
  
  updatePageLanguage() {
    // Update HTML lang attribute on every language update
    document.documentElement.setAttribute('lang', this.currentLang);

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      const params = element.getAttribute('data-i18n-params');
      const parsedParams = params ? JSON.parse(params) : {};
      
      element.textContent = this.translate(key, parsedParams);
    });
    
    // Update all elements with data-i18n-placeholder attribute
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.setAttribute('placeholder', this.translate(key));
    });
    
    // Update all elements with data-i18n-aria attribute
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      const key = element.getAttribute('data-i18n-aria');
      const attr = element.getAttribute('data-i18n-aria-attr') || 'aria-label';
      const params = element.getAttribute('data-i18n-params');
      const parsedParams = params ? JSON.parse(params) : {};
      
      element.setAttribute(attr, this.translate(key, parsedParams));
    });
    
    // Update language toggle buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      if (btn.getAttribute('data-lang') === this.currentLang) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      }
    });
  }
  
  attachEventListeners() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const lang = btn.getAttribute('data-lang');
        this.switchLanguage(lang);
      });
    });
  }
}

// Initialize language manager when DOM is ready
let languageManager;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    languageManager = new LanguageManager();
  });
} else {
  languageManager = new LanguageManager();
}

// Export for use in other scripts
window.LanguageManager = LanguageManager;
window.languageManager = languageManager;
