import { Injectable } from '@angular/core';

export interface FacilityFeature {
  id: string;
  index: string;
  title: string;
  description: string;
  icon: string;
  tag?: string;
}

export interface VenueSpec {
  label: string;
  value: string;
  note: string;
  icon: string;
  isPlaceholder?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'The Arena' | 'Tournaments' | 'Action' | 'Matchday';
  caption: string;
  image: string;
  alt: string;
  featured?: boolean;
}

export interface ContactInfoCard {
  label: string;
  value: string;
  hint: string;
  icon: string;
  isPlaceholder: boolean;
  href?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TurfDataService {
  readonly brand = {
    name: 'Unleash Syndicates',
    tagline: 'Where passion meets performance.',
    shortDescription:
      'A full-service event management team in Chennai engineering corporate badminton tournaments, high-impact productions, and unforgettable arena experiences.',
    logoFull: 'images/unleash-logo-dark.jpg',
    logoMark: 'images/unleash-mark-dark.jpg',
    copyrightYear: 2026,
  };

  readonly contactDetails = {
    phone: '9600186382',
    phoneHref: 'tel:+919600186382',
    email: 'iamyasin23@gmail.com',
    emailHref: 'mailto:iamyasin23@gmail.com',
    location: 'Unleash Syndicates, Kazura Garden 1st Main Road, Chennai - 600115',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kazura+Garden+1st+Main+Road+Chennai+600115',
    mapNote:
      'Located at Kazura Garden 1st Main Road, Chennai - 600115. Open directly in Google Maps or drop an embedded iframe here.',
  };

  readonly bio = {
    homePreview:
      'At Unleash Syndicates, we believe great events don’t just happen—they are engineered to leave a lasting impression. As a full-service event management company, we combine creative direction, strategic logistics, and meticulous on-ground execution for corporate badminton tournaments and large-scale productions in Chennai—so you can focus on your players while we bring the game to life.',
    fullParagraphs: [
      'At Unleash Syndicates, we believe great events don’t just happen—they are engineered to leave a lasting impression. As a full-service event management company, we specialize in turning ambitious visions into seamless, high-impact experiences. From high-stakes corporate summits and brand activations to bespoke private celebrations and large-scale productions, our team handles every phase of execution.',
      'We combine creative direction, strategic logistics, and meticulous on-ground management so you can focus on your players while we bring the game to life. We are a premier event management team dedicated to crafting remarkable experiences—blending bold creativity with flawless logistics to design, plan, and execute events that captivate audiences and elevate brands.',
    ],
    founder: {
      eyebrow: 'The Founder',
      name: 'Mr. Omar Yaseen',
      role: 'Founder, Unleash Syndicates',
      photo: 'images/founder-omar-yaseen.jpg',
      storyBefore:
        'With a background in Civil Engineering and experience as a working partner of a medical equipment company in Chennai, Mr. Omar Yaseen established Unleash Syndicates to unite people and elevate sport and corporate engagement to the next level. Prior to launching the syndicate, he was also the ',
      storyHighlight: 'founder of Unleash Badminton Arena',
      storyAfter: '—his previous venture that became the heartbeat of Unleash Syndicates.',
      quote: '“No matter how hard was today, I would still wake up and do it again tomorrow.”',
      quoteAuthor: 'Omar Yaseen',
    },
    whatWeDo: [
      {
        index: '01',
        title: 'Corporate Badminton Tournaments',
        description:
          'We conduct badminton tournaments for corporate companies in and around Chennai, managing draws, team hospitality, and competitive flow.',
        icon: 'trophy',
      },
      {
        index: '02',
        title: 'End-to-End Logistics',
        description:
          'Venue coordination, vendor management, budgeting, and timeline execution handled with precision from kickoff to final trophy presentation.',
        icon: 'layers',
      },
      {
        index: '03',
        title: 'Production & Execution',
        description:
          'Audio-visual staging, match fixtures, and live on-court coordination managed seamlessly from load-in to wrap-up.',
        icon: 'zap',
      },
    ],
    whyWeDoIt:
      'A game turning into a passion, a passion turning into an obsession, an obsession turning into an idea to create a platform and a bridge between companies and our venue. Our founder understood that good courts existed and great players existed, yet there was always a void in hosting tournaments properly. So, here we are—unleashing our syndicates to fill those voids and give everyone an amazing tournament experience.',
  };

  readonly whyChooseUsPoints: { title: string; detail: string; icon: string }[] = [
    {
      title: 'Tournament-ready environment',
      detail:
        'A multi-court indoor venue engineered to run knockout brackets, group stages, and championship finals smoothly.',
      icon: 'trophy',
    },
    {
      title: 'Sport-focused atmosphere',
      detail:
        'Dedicated exclusively to badminton — high-contrast lighting and vibrant green court surfaces.',
      icon: 'zap',
    },
    {
      title: 'End-to-end event execution',
      detail:
        'Creative direction, vendor coordination, AV staging, and match fixtures handled under one roof from load-in to wrap-up.',
      icon: 'shield-check',
    },
    {
      title: 'Built for corporate tournaments',
      detail:
        'A proven bridge between Chennai companies and our arena—delivering seamless tournament experiences for teams and brands.',
      icon: 'users',
    },
  ];

  readonly galleryItems: GalleryItem[] = [
    {
      id: 'g1',
      title: 'Inside Unleash Syndicates',
      category: 'The Arena',
      caption: 'Multi-court indoor badminton hall built for full-scale tournament days.',
      image: 'images/arena-real-bg.jpg',
      alt: 'Inside view of Unleash Syndicates multi-court indoor badminton arena',
      featured: true,
    },
    {
      id: 'g2',
      title: 'Overhead Arena Lighting',
      category: 'The Arena',
      caption: 'Uniform illumination across every court for crisp match visibility.',
      image: 'images/badminton-arena.jpg',
      alt: 'Indoor badminton courts illuminated by overhead linear lighting',
    },
    {
      id: 'g3',
      title: 'Championship Intensity',
      category: 'Tournaments',
      caption: 'Knockout match moments and high-stakes bracket clashes.',
      image: 'images/badminton-doubles.jpg',
      alt: 'Badminton doubles match framed through a racket inside an indoor arena',
    },
    {
      id: 'g4',
      title: 'Peak Match Action',
      category: 'Action',
      caption: 'Decisive overhead points under arena lights.',
      image: 'images/badminton-hero.jpg',
      alt: 'Badminton player jumping mid-air for an overhead smash',
    },
    {
      id: 'g5',
      title: 'Event-Grade Shuttles',
      category: 'Matchday',
      caption: 'Controlled indoor conditions built for consistent tournament play.',
      image: 'images/badminton-shuttle-duo.jpg',
      alt: 'Two white feather shuttlecocks resting side by side on court',
      featured: true,
    },
    {
      id: 'g6',
      title: 'Court Precision',
      category: 'Matchday',
      caption: 'Sharp lines and cushioned green surfaces ready for every draw.',
      image: 'images/badminton-court-line.jpg',
      alt: 'Neon green nylon shuttlecock beside crisp white lines on emerald green badminton court flooring',
    },
  ];

  readonly contactCards: ContactInfoCard[] = [
    {
      label: 'Phone Number',
      value: '9600186382',
      hint: 'Call directly for tournament bookings, event dates & venue inquiries',
      icon: 'phone',
      isPlaceholder: false,
      href: 'tel:+919600186382',
    },
    {
      label: 'Email Address',
      value: 'iamyasin23@gmail.com',
      hint: 'Email directly for tournament bookings, corporate inquiries & event dates',
      icon: 'mail',
      isPlaceholder: false,
      href: 'mailto:iamyasin23@gmail.com',
    },
    {
      label: 'Venue Location',
      value: 'Unleash Syndicates, Kazura Garden 1st Main Road, Chennai - 600115',
      hint: 'Verified Chennai venue address — click below for Google Maps',
      icon: 'map-pin',
      isPlaceholder: false,
      href: 'https://www.google.com/maps/search/?api=1&query=Kazura+Garden+1st+Main+Road+Chennai+600115',
    },
    {
      label: 'Social Media',
      value: '@unleashsyndicates',
      hint: 'Tournament highlights, schedules & event reels — link official profiles',
      icon: 'share-2',
      isPlaceholder: true,
    },
  ];

  readonly venueFacilities = [
    {
      index: '01',
      title: '6 Full-Size Badminton Courts',
      metric: '6 Courts',
      description:
        'Six indoor synthetic badminton courts arranged side-by-side to keep group stages, knockouts, and finals moving smoothly on tournament day.',
      icon: 'layers',
      highlight: false,
      badge: '',
    },
    {
      index: '02',
      title: 'Restrooms, Change Rooms & Showers',
      metric: 'Men & Women',
      description:
        'Dedicated, well-maintained Men and Women restrooms, private changing rooms, and shower facilities for full-day player comfort.',
      icon: 'shower-head',
      highlight: false,
      badge: '',
    },
    {
      index: '03',
      title: 'Dining Area & Water Dispensers',
      metric: '25 People at Once',
      description:
        'Spacious dining zone seating 25 guests comfortably at a time, equipped with chilled water dispensers across the venue.',
      icon: 'utensils',
      highlight: false,
      badge: '',
    },
    {
      index: '04',
      title: 'Electrical Exhaust Ventilation',
      metric: 'Air Circulation & Temp Control',
      description:
        'High-capacity electrical exhaust fans engineered to provide continuous air ventilation and maintain comfortable indoor room temperature.',
      icon: 'wind',
      highlight: true,
      badge: 'Ventilation & Temp Control',
    },
    {
      index: '05',
      title: 'Dedicated Car Parking',
      metric: '25 Cars Capacity',
      description:
        'On-site parking for 25 vehicles, ensuring hassle-free arrival and smooth departure for corporate teams, organizers, and guests.',
      icon: 'car',
      highlight: true,
      badge: '',
    },
  ];

  readonly tournamentServices = [
    {
      step: '01',
      title: 'Organisers, Referees & Match Fixtures',
      description:
        'End-to-end tournament desk coordination with dedicated organizers, qualified match referees, and live fixture scheduling.',
      icon: 'clipboard-list',
    },
    {
      step: '02',
      title: 'Food & Beverages',
      description:
        'Curated player hydration, team meal service, and refreshment counters tailored for full-day corporate tournaments.',
      icon: 'utensils',
    },
    {
      step: '03',
      title: 'Chair, Fan & Table Setups',
      description:
        'Complete court-side seating, official scoring tables, and cooling fan arrangements ready before the first serve.',
      icon: 'armchair',
    },
    {
      step: '04',
      title: 'Trophies & Awards',
      description:
        'Championship trophies, runner-up shields, and podium presentation moments crafted for winning squads.',
      icon: 'trophy',
    },
    {
      step: '05',
      title: 'Standees & Banners',
      description:
        'Custom 10x10 stage backdrops, branded welcome standees, and sponsor banners positioned cleanly around the arena.',
      icon: 'flag',
    },
    {
      step: '06',
      title: 'Speakers & Mic (AV)',
      description:
        'Arena-wide sound system and wireless microphones for announcements, player walkouts, and closing ceremonies.',
      icon: 'volume-2',
    },
    {
      step: '07',
      title: 'First Aid, Physio, Ambulance & Fire Extinguisher',
      description:
        'On-site first aid kits, sports physiotherapist support, emergency ambulance readiness, and fire extinguishers across the arena for complete event safety.',
      icon: 'shield-check',
    },
  ];
}
