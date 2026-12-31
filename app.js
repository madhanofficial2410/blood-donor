/* ==========================================================================
   Kindred Blood — Interactive Client Application
   Pure ES6 module-free script for instant zero-build reliability
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Data Models
     ------------------------------------------------------------------------ */
  const BLOOD_ORDER = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const COMPATIBILITY = {
    'O-': {
      role: 'Universal Red Cell Donor',
      pop: '7% of population',
      desc: 'In emergencies when there is no time to type a patient’s blood, paramedics and ERs reach for O− first.',
      give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      receive: ['O-'],
      plasmaGive: ['O-', 'O+'],
    },
    'O+': {
      role: 'Most Needed Everyday Type',
      pop: '37% of population',
      desc: 'Because nearly 4 in 10 people share O+, it is the most frequently transfused blood type in regional hospitals.',
      give: ['O+', 'A+', 'B+', 'AB+'],
      receive: ['O-', 'O+'],
      plasmaGive: ['O-', 'O+'],
    },
    'A-': {
      role: 'High-Value Trauma & Platelet Type',
      pop: '6% of population',
      desc: 'A− red cells and platelets are vital for cancer patients, expectant mothers, and surgical teams.',
      give: ['A-', 'A+', 'AB-', 'AB+'],
      receive: ['O-', 'A-'],
      plasmaGive: ['O-', 'O+', 'A-', 'A+'],
    },
    'A+': {
      role: 'Core Surgical & Oncology Donor',
      pop: '34% of population',
      desc: 'A+ is the second most common blood type—ideal for both whole-blood visits and platelet donations.',
      give: ['A+', 'AB+'],
      receive: ['O-', 'O+', 'A-', 'A+'],
      plasmaGive: ['O-', 'O+', 'A-', 'A+'],
    },
    'B-': {
      role: 'Rare & Essential Reserve',
      pop: '2% of population',
      desc: 'Fewer than 1 in 50 people have B− blood, so just a small dip in appointments can tighten hospital supply fast.',
      give: ['B-', 'B+', 'AB-', 'AB+'],
      receive: ['O-', 'B-'],
      plasmaGive: ['O-', 'O+', 'B-', 'B+'],
    },
    'B+': {
      role: 'Steady Community Backbone',
      pop: '9% of population',
      desc: 'B+ donors are a reliable lifeline for patients managing sickle cell disease, trauma recovery, and chronic anemia.',
      give: ['B+', 'AB+'],
      receive: ['O-', 'O+', 'B-', 'B+'],
      plasmaGive: ['O-', 'O+', 'B-', 'B+'],
    },
    'AB-': {
      role: 'Rarest Type · Universal Plasma',
      pop: '1% of population',
      desc: 'AB− is the rarest blood group, and its plasma is safe for every patient regardless of blood type.',
      give: ['AB-', 'AB+'],
      receive: ['O-', 'A-', 'B-', 'AB-'],
      plasmaGive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    },
    'AB+': {
      role: 'Universal Recipient · Plasma Hero',
      pop: '3% of population',
      desc: 'AB+ plasma can be transfused to anyone in critical care—making AB+ plasma donors indispensable in ICUs.',
      give: ['AB+'],
      receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      plasmaGive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    },
  };

  // Inventory across 3 components (units on hand, target, days left)
  const INVENTORY = {
    whole: {
      'O-':  { units: 142, target: 420, days: 1.8, status: 'critical' },
      'O+':  { units: 390, target: 680, days: 3.1, status: 'low' },
      'A-':  { units: 138, target: 340, days: 2.1, status: 'critical' },
      'A+':  { units: 495, target: 590, days: 4.8, status: 'optimal' },
      'B-':  { units: 94,  target: 210, days: 2.6, status: 'low' },
      'B+':  { units: 268, target: 320, days: 5.2, status: 'optimal' },
      'AB-': { units: 58,  target: 140, days: 2.9, status: 'low' },
      'AB+': { units: 176, target: 200, days: 6.1, status: 'optimal' },
    },
    platelets: {
      'O-':  { units: 34, target: 90,  days: 1.4, status: 'critical' },
      'O+':  { units: 72, target: 140, days: 2.2, status: 'critical' },
      'A-':  { units: 48, target: 88,  days: 2.4, status: 'low' },
      'A+':  { units: 84, target: 120, days: 3.1, status: 'low' },
      'B-':  { units: 28, target: 60,  days: 2.0, status: 'critical' },
      'B+':  { units: 64, target: 85,  days: 3.8, status: 'optimal' },
      'AB-': { units: 32, target: 42,  days: 4.0, status: 'optimal' },
      'AB+': { units: 52, target: 64,  days: 4.4, status: 'optimal' },
    },
    plasma: {
      'O-':  { units: 240, target: 280, days: 7.4, status: 'optimal' },
      'O+':  { units: 380, target: 440, days: 7.1, status: 'optimal' },
      'A-':  { units: 190, target: 270, days: 4.2, status: 'low' },
      'A+':  { units: 310, target: 360, days: 6.8, status: 'optimal' },
      'B-':  { units: 112, target: 165, days: 3.9, status: 'low' },
      'B+':  { units: 205, target: 240, days: 6.5, status: 'optimal' },
      'AB-': { units: 54,  target: 180, days: 1.9, status: 'critical' },
      'AB+': { units: 96,  target: 240, days: 2.3, status: 'critical' },
    },
  };

  const DONATION_TYPES = [
    { id: 'whole', name: 'Whole Blood', meta: '45 min visit · Every 56 days' },
    { id: 'platelets', name: 'Platelets', meta: '90 min visit · Cancer & trauma care' },
    { id: 'double', name: 'Double Red Cells', meta: '75 min visit · High impact for O− / O+' },
    { id: 'plasma', name: 'Plasma', meta: '60 min visit · Best for AB / A / B' },
  ];

  const CENTERS = [
    {
      id: 'midtown',
      name: 'Kindred Midtown Lounge',
      neighborhood: 'Midtown',
      zip: '94107',
      address: '420 Linden Avenue, Suite 120',
      distance: '1.2 mi',
      hours: 'Open today · 8:00 AM – 7:00 PM',
      wait: '10 min wait',
      type: 'lounge',
      urgent: true,
      needs: ['O-', 'A-'],
      tags: ['walkin', 'platelets'],
      x: 318, y: 198,
    },
    {
      id: 'northpark',
      name: 'North Park Wellness Clinic',
      neighborhood: 'North Park',
      zip: '94109',
      address: '885 Cedar Commons Way',
      distance: '2.4 mi',
      hours: 'Open today · 7:30 AM – 6:00 PM',
      wait: '5 min wait',
      type: 'lounge',
      urgent: false,
      needs: ['O+', 'B-'],
      tags: ['walkin'],
      x: 158, y: 122,
    },
    {
      id: 'harborview',
      name: 'Harborview Hospital Donor Hub',
      neighborhood: 'Harborview',
      zip: '94105',
      address: '12 Pier Boulevard, East Wing',
      distance: '3.1 mi',
      hours: 'Open today · 7:00 AM – 8:00 PM',
      wait: '15 min wait',
      type: 'lounge',
      urgent: true,
      needs: ['O-', 'AB-'],
      tags: ['platelets', 'walkin'],
      x: 492, y: 168,
    },
    {
      id: 'oakridge',
      name: 'Oakridge Community Mobile Bus',
      neighborhood: 'Oakridge',
      zip: '94112',
      address: 'Oakridge Plaza · Beside Public Library',
      distance: '3.8 mi',
      hours: 'Today only · 10:00 AM – 4:30 PM',
      wait: '20 min wait',
      type: 'mobile',
      urgent: false,
      needs: ['O-', 'O+', 'A-'],
      tags: ['mobile', 'walkin'],
      x: 468, y: 342,
    },
    {
      id: 'westside',
      name: 'Westside Civic Drive',
      neighborhood: 'Westside',
      zip: '94122',
      address: '2150 Sunset Terrace, Hall B',
      distance: '4.6 mi',
      hours: 'Tomorrow · 9:00 AM – 5:00 PM',
      wait: 'Appointments',
      type: 'mobile',
      urgent: false,
      needs: ['A+', 'B-'],
      tags: ['mobile'],
      x: 146, y: 396,
    },
  ];

  const JOURNEY_STEPS = [
    {
      num: '01',
      label: 'Check-in',
      duration: '10 min',
      minutes: 10,
      title: 'Warm welcome & quick sign-in',
      body: 'Show a photo ID, scan your digital pass, and settle into our sunlit lounge. We offer chilled water or herbal tea while you answer a private digital health questionnaire.',
      tips: [
        'Digital pass lets you skip the clipboard line completely',
        'Bring a driver’s license, passport, or student ID',
        'Free validated parking or bike racks right outside every lounge',
      ],
      image: 'assets/hero-donation.jpg',
      alt: 'Friendly nurse greeting a donor in a sunlit modern lounge',
    },
    {
      num: '02',
      label: 'Health Screen',
      duration: '10 min',
      minutes: 10,
      title: 'Private mini wellness check',
      body: 'In a calm private room, a licensed nurse checks your temperature, pulse, blood pressure, and a gentle fingertip iron reading—like a quick complimentary checkup before you give.',
      tips: [
        'Your health stats are saved privately in your Donor Portal',
        'Ask any question at your own pace—no rushing',
        'If your iron is slightly low, we’ll help you plan another day',
      ],
      image: 'assets/story-donor.jpg',
      alt: 'Smiling woman relaxing near a sunlit window before her donation',
    },
    {
      num: '03',
      label: 'Donation',
      duration: '10 min',
      minutes: 10,
      title: 'One tiny pinch, ten quiet minutes',
      body: 'Settle into an ergonomic heated recliner with a blanket, headphones, or a good podcast. Most donors say the whole-blood donation is over far faster than they expected.',
      tips: [
        'Average draw time is just 8 to 10 minutes',
        'A nurse stays nearby the entire time for comfort',
        'Sterile, single-use equipment—100% safe and never reused',
      ],
      image: 'assets/hero-donation.jpg',
      alt: 'Donor comfortably reclining in a calm oak-and-linen donation chair',
    },
    {
      num: '04',
      label: 'Snack & Rest',
      duration: '15 min',
      minutes: 15,
      title: 'Recharge in the recovery café',
      body: 'After a clean bandage, enjoy complimentary fresh orange juice, herbal tea, dark chocolate, and iron-rich snacks while your body begins replenishing plasma volume right away.',
      tips: [
        'Drink an extra 2 glasses of water over the rest of the day',
        'Skip heavy gym sessions for 24 hours—you earned a calm evening',
        'We’ll message you the moment your blood reaches a local hospital',
      ],
      image: 'assets/recovery-cafe.jpg',
      alt: 'Warm recovery cafe tray with herbal tea, orange juice, and iron-rich snacks',
      fallbackImage: 'assets/hero-donation.jpg',
    },
  ];

  const ELIGIBILITY_QUESTIONS = [
    {
      id: 'age',
      question: 'Are you 17 years old or older?',
      hint: 'In some regions 16-year-olds may donate with signed parental consent.',
      options: [
        { value: 'yes', label: 'Yes, I’m 17 or older', sub: 'Meets standard adult age requirement' },
        { value: '16', label: 'I’m 16 years old', sub: 'Consent form required at check-in' },
        { value: 'no', label: 'Under 16', sub: 'We’d love to welcome you soon' },
      ],
    },
    {
      id: 'weight',
      question: 'Do you weigh at least 110 lbs (50 kg)?',
      hint: 'This ensures donating one pint stays comfortably safe for your blood volume.',
      options: [
        { value: 'yes', label: 'Yes, 110 lbs (50 kg) or more' },
        { value: 'no', label: 'Under 110 lbs (50 kg)' },
      ],
    },
    {
      id: 'health',
      question: 'Are you feeling healthy and well today?',
      hint: 'Free from fever, cold, flu, or active antibiotics for the past 48 hours.',
      options: [
        { value: 'yes', label: 'Yes, feeling great today' },
        { value: 'sick', label: 'Recovering from a cold or on antibiotics' },
      ],
    },
    {
      id: 'recent',
      question: 'Have you donated whole blood in the last 56 days?',
      hint: 'Your body needs 8 weeks between whole-blood visits to rebuild red blood cells.',
      options: [
        { value: 'no', label: 'No, it’s been longer (or I’m a first-timer)' },
        { value: 'yes', label: 'Yes, within the past 8 weeks' },
      ],
    },
  ];

  const CHECKLIST = [
    { id: 'water', text: 'Drink 500 ml of water in the 2 hours before arriving' },
    { id: 'meal', text: 'Eat a balanced, iron-rich meal (avoid fasting)' },
    { id: 'id', text: 'Bring a valid photo ID or digital Donor Pass' },
    { id: 'sleeves', text: 'Wear a comfortable top with easy-to-roll sleeves' },
    { id: 'sleep', text: 'Get a good night’s rest (aim for 7+ hours)' },
  ];

  const FAQS = [
    {
      q: 'Does donating blood actually hurt?',
      a: 'Most donors describe a quick 2-second pinch when the needle goes in—similar to a routine blood test—followed by zero pain during the 8–10 minute donation. Our nurses use gentle distraction techniques and warm compresses if you feel nervous.',
    },
    {
      q: 'I have a tattoo or piercing. Can I still donate?',
      a: 'In most cases, yes! If your tattoo or piercing was done at a licensed, state-regulated studio with sterile single-use ink and needles, there is no waiting period. If done elsewhere, a brief 3-month wait applies.',
    },
    {
      q: 'Should I fast before my appointment?',
      a: 'No—please do the opposite! Eating a healthy iron-rich meal and drinking plenty of water before you arrive keeps your blood pressure steady and makes recovery effortless.',
    },
    {
      q: 'Can I donate if I take daily medications?',
      a: 'Most common medications—including blood pressure meds, thyroid medication, birth control, and routine allergy relief—do not prevent you from donating. Bring a quick list or call our nurse line to double-check specific prescriptions.',
    },
    {
      q: 'How quickly does my body replace the blood?',
      a: 'Your body replaces the fluid (plasma) volume within 24–48 hours with normal hydration. Red blood cells replenish gradually over 4 to 8 weeks, which is why whole-blood visits are spaced 56 days apart.',
    },
    {
      q: 'Is it safe to donate if I don’t know my blood type?',
      a: 'Absolutely! Select “I don’t know yet” when booking. After your first visit, our lab tests and confirms your exact blood type and updates it right inside your Donor Portal.',
    },
  ];

  const TIME_SLOTS = ['08:30 AM', '09:45 AM', '11:00 AM', '01:15 PM', '03:00 PM', '04:45 PM'];

  /* ------------------------------------------------------------------------
     State & Persistence
     ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    appointments: 'kindred_appointments_v1',
    checklist: 'kindred_checklist_v1',
    urgentDismissed: 'kindred_urgent_dismissed_v1',
    hydration: 'kindred_hydration_v1',
    appeals: 'kindred_appeals_v1',
    profile: 'kindred_profile_v1',
    liveBgPaused: 'kindred_live_bg_paused_v1',
  };

  const DEFAULT_APPEALS = [
    {
      id: 'APL-402',
      hospital: 'Harborview Trauma Center · Bay 3',
      bloodType: 'O-',
      units: '3',
      component: 'Whole Blood',
      urgency: 'critical',
      phone: '(800) 555-0194',
      posted: '18 min ago',
      sample: true,
    },
    {
      id: 'APL-398',
      hospital: 'Midtown Oncology Wing · Floor 6',
      bloodType: 'A-',
      units: '2',
      component: 'Platelets',
      urgency: 'urgent',
      phone: '(555) 318-2490',
      posted: '1 hr ago',
      sample: true,
    },
    {
      id: 'APL-391',
      hospital: 'North Park Maternity Suite',
      bloodType: 'B-',
      units: '2',
      component: 'Whole Blood',
      urgency: 'scheduled',
      phone: '(555) 204-8812',
      posted: '3 hrs ago',
      sample: true,
    },
  ];

  const NUTRITION_DATA = {
    before: [
      { title: 'Iron-rich meals', desc: 'Spinach, lentils, red beans, lean meats, tofu, or fortified oats.' },
      { title: 'Vitamin C pairing', desc: 'Add oranges, bell peppers, or berries to boost iron absorption 3×.' },
      { title: 'Extra water (500 mL)', desc: 'Drink two full glasses 1–2 hours before check-in for easy vein access.' },
      { title: 'Healthy salty snack', desc: 'Pretzels or salted nuts help maintain steady blood pressure.' },
    ],
    after: [
      { title: 'Quick recovery sugars', desc: 'Fresh juice, herbal tea, dark chocolate, or dried apricots right away.' },
      { title: 'Keep hydrating', desc: 'Drink 2–4 extra glasses of water over the next 24 hours.' },
      { title: 'Protein + complex carbs', desc: 'Whole-grain wrap, eggs, chickpeas, or yogurt bowl to restore energy.' },
      { title: 'Take it easy tonight', desc: 'Skip intense weightlifting and hot saunas for the next 24 hours.' },
    ],
    avoid: [
      { title: 'Skipping breakfast or fasting', desc: 'Empty stomachs increase dizziness—always eat a steady meal first.' },
      { title: 'Greasy / fried foods', desc: 'Heavy saturated fats can interfere with blood component testing.' },
      { title: 'Alcohol (24 hrs before/after)', desc: 'Alcohol dehydrates plasma volume and slows post-donation recovery.' },
      { title: 'Excessive caffeine', desc: 'Too much coffee can mildly dehydrate you—balance every cup with water.' },
    ],
  };

  const CALC_INTERVALS = {
    whole: { days: 56, name: 'Whole Blood', livesPerYear: 18 },
    double: { days: 112, name: 'Double Red Cells', livesPerYear: 18 },
    platelets: { days: 7, name: 'Platelets', livesPerYear: 24 },
    plasma: { days: 28, name: 'Plasma', livesPerYear: 13 },
  };

  let liveBgPaused = false;
  let liveBgRafId = null;

  function safeLoad(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  }

  const state = {
    component: 'whole',
    supplyFilter: 'all',
    selectedBlood: 'O-',
    journeyStep: 0,
    centerSearch: '',
    centerFilter: 'all',
    selectedCenterId: 'midtown',
    quizStep: 0,
    quizAnswers: {},
    checklistDone: safeLoad(STORAGE_KEYS.checklist, {}),
    appointments: safeLoad(STORAGE_KEYS.appointments, []),
    booking: {
      step: 1,
      bloodType: 'O-',
      donationType: 'whole',
      centerId: 'midtown',
      dateOffset: 0,
      timeSlot: '09:45 AM',
      fullName: '',
      email: '',
      phone: '',
      firstTimer: true,
      smsReminder: true,
      confirmedAppt: null,
    },
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusLabel(status) {
    if (status === 'critical') return 'Critical';
    if (status === 'low') return 'Low Stock';
    return 'Healthy';
  }

  function getUpcomingDays(count = 5) {
    const days = [];
    const now = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 0; i < count; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      days.push({
        offset: i,
        weekday: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : dayNames[d.getDay()],
        dayNum: d.getDate(),
        month: monthNames[d.getMonth()],
        isoDate: d.toISOString().slice(0, 10),
        fullLabel: `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`,
      });
    }
    return days;
  }

  function showToast(message, tone = 'default') {
    const container = $('#toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    const iconColor = tone === 'success' ? '#5AD197' : tone === 'error' ? '#FF8A99' : '#FFB4BE';
    el.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">
        ${tone === 'error'
          ? '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>'
          : '<path d="M20 6 9 17l-5-5"/>'}
      </svg>
      <span>${escapeHtml(message)}</span>
    `;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  function generateRefCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `KND-${num}`;
  }

  function renderQrSvg(seedStr) {
    // Crisp deterministic 7x7 pseudo-QR SVG for visual booking pass
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    let rects = '';
    const size = 7;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2);
        const bit = ((hash >> ((r * size + c) % 28)) & 1) === 1;
        if (isCorner || bit) {
          rects += `<rect x="${c * 8 + 4}" y="${r * 8 + 4}" width="6.5" height="6.5" rx="1.4" fill="#181619"/>`;
        }
      }
    }
    return `<svg class="pass-qr" viewBox="0 0 64 64" aria-hidden="true">${rects}</svg>`;
  }

  function downloadIcs(appt) {
    const dateCompact = appt.isoDate.replace(/-/g, '');
    // Parse simple 12h time e.g. "09:45 AM"
    const match = appt.timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
    let hour = match ? parseInt(match[1], 10) : 9;
    const min = match ? parseInt(match[2], 10) : 0;
    if (match && match[3].toUpperCase() === 'PM' && hour !== 12) hour += 12;
    if (match && match[3].toUpperCase() === 'AM' && hour === 12) hour = 0;
    const pad = (n) => String(n).padStart(2, '0');
    const start = `${dateCompact}T${pad(hour)}${pad(min)}00`;
    const endHour = hour + 1;
    const end = `${dateCompact}T${pad(endHour)}${pad(min)}00`;

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kindred Blood Network//Booking//EN',
      'BEGIN:VEVENT',
      `UID:${appt.ref}@kindredblood.org`,
      `DTSTAMP:${start}Z`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:Blood Donation (${appt.donationName}) — Kindred`,
      `LOCATION:${appt.centerName}, ${appt.centerAddress}`,
      `DESCRIPTION:Booking Ref: ${appt.ref}. Drink 500ml water and eat an iron-rich meal before arriving. Bring photo ID.`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kindred-donation-${appt.ref}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Calendar invite (.ics) downloaded', 'success');
  }

  /* ------------------------------------------------------------------------
     1. Live Blood Supply & Compatibility Explorer
     ------------------------------------------------------------------------ */
  function renderBloodGrid() {
    const grid = $('#bloodGrid');
    const data = INVENTORY[state.component];

    grid.innerHTML = BLOOD_ORDER.map((type) => {
      const item = data[type];
      const pct = Math.max(10, Math.min(100, Math.round((item.units / item.target) * 100)));
      const isSelected = state.selectedBlood === type;
      const matchesFilter = state.supplyFilter === 'all' || item.status === state.supplyFilter;

      return `
        <button
          type="button"
          class="blood-card ${isSelected ? 'selected' : ''} ${!matchesFilter ? 'dimmed' : ''}"
          data-blood-type="${type}"
          aria-pressed="${isSelected}"
        >
          <div class="blood-card-head">
            <span class="blood-type-label">${type.replace('-', '−')}</span>
            <span class="badge badge-${item.status}">${statusLabel(item.status)}</span>
          </div>
          <div class="blood-meter-wrap">
            <div class="blood-drop-gauge" aria-hidden="true">
              <div class="blood-drop-fill ${item.status}" style="height:${pct}%"></div>
            </div>
            <div class="blood-metrics">
              <div class="blood-days tabular">${item.days} days</div>
              <div class="blood-units tabular">${item.units} / ${item.target} units</div>
            </div>
          </div>
          <div class="blood-card-foot">
            <span>${pct}% of target</span>
            <span>${isSelected ? 'Viewing match' : 'Check match →'}</span>
          </div>
        </button>
      `;
    }).join('');

    $$('.blood-card', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedBlood = btn.dataset.bloodType;
        renderBloodGrid();
        renderCompatibility();
      });
    });
  }

  function renderCompatibility() {
    const panel = $('#compatPanel');
    const type = state.selectedBlood;
    const info = COMPATIBILITY[type];
    const isPlasma = state.component === 'plasma';
    const giveList = isPlasma ? info.plasmaGive : info.give;
    const displayType = type.replace('-', '−');

    panel.innerHTML = `
      <div>
        <div class="compat-summary-type">
          <div class="compat-big-pill">${displayType}</div>
          <div>
            <div class="compat-role">${escapeHtml(isPlasma ? 'Plasma Compatibility' : info.role)}</div>
            <div class="compat-pop">${escapeHtml(info.pop)}</div>
          </div>
        </div>
        <p class="compat-desc">${escapeHtml(info.desc)}</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="book" data-blood="${type}">
          Book as ${displayType} Donor
        </button>
      </div>

      <div class="compat-col">
        <div class="compat-col-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ruby)" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          Can donate ${isPlasma ? 'plasma' : 'red cells'} to (${giveList.length} ${giveList.length === 1 ? 'type' : 'types'})
        </div>
        <div class="compat-chips">
          ${BLOOD_ORDER.map((t) => `<span class="compat-chip ${giveList.includes(t) ? 'match-give' : ''}">${t.replace('-', '−')}</span>`).join('')}
        </div>
        <div class="compat-meta-line">Highlighted groups safely receive from <strong>${displayType}</strong>.</div>
      </div>

      <div class="compat-col">
        <div class="compat-col-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--emerald)" stroke-width="2.4" stroke-linecap="round"><path d="M19 12H5M11 19l-7-7 7-7"/></svg>
          Can receive red cells from (${info.receive.length} ${info.receive.length === 1 ? 'type' : 'types'})
        </div>
        <div class="compat-chips">
          ${BLOOD_ORDER.map((t) => `<span class="compat-chip ${info.receive.includes(t) ? 'match-receive' : ''}">${t.replace('-', '−')}</span>`).join('')}
        </div>
        <div class="compat-meta-line">Compatible donor sources if a <strong>${displayType}</strong> patient needs care.</div>
      </div>
    `;

    bindBookingTriggers(panel);
  }

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Zero-lag CSS Bubble Glow Tab Controllers
     ------------------------------------------------------------------------ */
  function initSupplyControls() {
    $$('[data-component]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.component = tab.dataset.component;
        $$('[data-component]').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderBloodGrid();
        renderCompatibility();
      });
    });

    $$('[data-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.supplyFilter = tab.dataset.filter;
        $$('[data-filter]').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderBloodGrid();
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Eligibility Mini-Wizard & Pre-Donation Checklist
     ------------------------------------------------------------------------ */
  function renderEligibility() {
    const card = $('#eligibilityCard');
    const total = ELIGIBILITY_QUESTIONS.length;

    if (state.quizStep >= total) {
      const a = state.quizAnswers;
      let status = 'eligible';
      let title = 'You look ready to donate!';
      let body = 'Based on your answers, you appear eligible to give whole blood today. A licensed nurse will confirm everything with a quick 10-minute health screen at check-in.';

      if (a.age === 'no') {
        status = 'defer';
        title = 'Almost old enough!';
        body = 'You can begin donating at 16 (with parental consent) or 17 in most regions. In the meantime, sharing a drive or volunteering makes a huge difference.';
      } else if (a.weight === 'no') {
        status = 'defer';
        title = 'A little below the minimum weight';
        body = 'For your safety, whole-blood donors must weigh at least 110 lbs (50 kg). Feel free to check back whenever your weight meets the guideline.';
      } else if (a.health === 'sick') {
        status = 'defer';
        title = 'Let yourself fully recover first';
        body = 'Please wait until you’ve been symptom-free and off antibiotics for at least 48 hours. Rest up, hydrate, and book a slot for next week!';
      } else if (a.recent === 'yes') {
        status = 'defer';
        title = 'Your body is still recharging';
        body = 'Whole-blood donations are spaced 56 days apart to keep your iron levels healthy. You may still qualify to donate platelets sooner—check with our nurse line.';
      } else if (a.age === '16') {
        status = 'eligible';
        title = 'Eligible with parental consent';
        body = 'Great news—16-year-old donors can save up to three lives! Just bring a signed parent or guardian consent form when you arrive.';
      }

      card.innerHTML = `
        <div class="quiz-result">
          <div class="result-icon ${status}">
            ${status === 'eligible'
              ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
              : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/></svg>'}
          </div>
          <h3 class="result-title">${escapeHtml(title)}</h3>
          <p class="result-body">${escapeHtml(body)}</p>
          <div class="result-actions">
            ${status === 'eligible'
              ? '<button type="button" class="btn btn-primary" data-action="book">Book My Appointment</button>'
              : '<a href="#centers" class="btn btn-secondary">Browse Future Drives</a>'}
            <button type="button" class="btn btn-ghost" id="quizRestartBtn">Start Over</button>
          </div>
          <div class="result-note">
            Self-check guidance only. Final eligibility is always confirmed privately by a licensed clinician at the donation center.
          </div>
        </div>
      `;

      $('#quizRestartBtn').addEventListener('click', () => {
        state.quizStep = 0;
        state.quizAnswers = {};
        renderEligibility();
      });
      bindBookingTriggers(card);
      return;
    }

    const q = ELIGIBILITY_QUESTIONS[state.quizStep];
    const progressPct = Math.round(((state.quizStep + 1) / total) * 100);
    const chosen = state.quizAnswers[q.id];

    card.innerHTML = `
      <div class="quiz-progress-head">
        <span>Question ${state.quizStep + 1} of ${total}</span>
        <span class="tabular">${progressPct}%</span>
      </div>
      <div class="quiz-progress-bar" aria-hidden="true"><span style="width:${progressPct}%"></span></div>
      <h3 class="quiz-question">${escapeHtml(q.question)}</h3>
      <p class="quiz-hint">${escapeHtml(q.hint)}</p>
      <div class="quiz-options">
        ${q.options.map((opt) => `
          <button type="button" class="quiz-opt ${chosen === opt.value ? 'selected' : ''}" data-quiz-val="${opt.value}">
            <span>
              ${escapeHtml(opt.label)}
              ${opt.sub ? `<small>${escapeHtml(opt.sub)}</small>` : ''}
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        `).join('')}
      </div>
      <div class="quiz-nav">
        <button type="button" class="btn btn-ghost btn-sm" id="quizBackBtn" ${state.quizStep === 0 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>← Back</button>
        <span style="font-size:12.5px;color:var(--ink-muted);">Takes about 60 seconds</span>
      </div>
    `;

    $$('[data-quiz-val]', card).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizAnswers[q.id] = btn.dataset.quizVal;
        state.quizStep += 1;
        renderEligibility();
      });
    });

    const back = $('#quizBackBtn', card);
    if (back && state.quizStep > 0) {
      back.addEventListener('click', () => {
        state.quizStep -= 1;
        renderEligibility();
      });
    }
  }

  function renderChecklist() {
    const wrap = $('#checklistItems');
    const doneCount = CHECKLIST.filter((c) => state.checklistDone[c.id]).length;
    const statusBadge = $('#checklistStatus');
    statusBadge.textContent = doneCount === CHECKLIST.length ? 'All 5 ready!' : `${doneCount} / ${CHECKLIST.length} ready`;
    statusBadge.className = `badge tabular ${doneCount === CHECKLIST.length ? 'badge-optimal' : 'badge-neutral'}`;

    wrap.innerHTML = CHECKLIST.map((item) => {
      const done = Boolean(state.checklistDone[item.id]);
      return `
        <button type="button" class="check-row ${done ? 'done' : ''}" data-check-id="${item.id}" aria-pressed="${done}">
          <span class="check-box" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <span>${escapeHtml(item.text)}</span>
        </button>
      `;
    }).join('');

    $$('[data-check-id]', wrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.checkId;
        state.checklistDone[id] = !state.checklistDone[id];
        safeSave(STORAGE_KEYS.checklist, state.checklistDone);
        renderChecklist();
        const nowDone = CHECKLIST.filter((c) => state.checklistDone[c.id]).length;
        if (nowDone === CHECKLIST.length) {
          showToast('You’re 100% prepped for a smooth donation!', 'success');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. 45-Minute Donation Journey Walkthrough (Bubble Glow Tab Bar)
     ------------------------------------------------------------------------ */
  function initJourneyTabs() {
    const tabsWrap = $('#journeyTabs');
    if (!tabsWrap) return;

    tabsWrap.innerHTML = JOURNEY_STEPS.map((step, i) => `
      <button
        type="button"
        role="tab"
        aria-selected="${i === state.journeyStep}"
        class="journey-tab ${i === state.journeyStep ? 'active' : ''}"
        data-step-idx="${i}"
      >
        <span class="step-num">${step.num}</span>
        <span>${escapeHtml(step.label)}</span>
      </button>
    `).join('');

    $$('[data-step-idx]', tabsWrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.journeyStep = Number(btn.dataset.stepIdx);
        renderJourney();
      });
    });
  }

  function renderJourney() {
    const tabsWrap = $('#journeyTabs');
    const panel = $('#journeyPanel');
    const current = JOURNEY_STEPS[state.journeyStep];

    if (!$('[data-step-idx]', tabsWrap)) {
      initJourneyTabs();
    } else {
      $$('[data-step-idx]', tabsWrap).forEach((btn, i) => {
        const active = i === state.journeyStep;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }

    const fallback = current.fallbackImage || 'assets/hero-donation.jpg';

    panel.innerHTML = `
      <div>
        <span class="journey-time-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
          Step ${current.num} · About ${current.duration}
        </span>
        <h3>${escapeHtml(current.title)}</h3>
        <p>${escapeHtml(current.body)}</p>
        <div class="journey-tips">
          ${current.tips.map((t) => `
            <div class="journey-tip">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              <span>${escapeHtml(t)}</span>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          ${state.journeyStep < JOURNEY_STEPS.length - 1
            ? `<button type="button" class="btn btn-dark btn-sm" id="journeyNextBtn">Next: ${escapeHtml(JOURNEY_STEPS[state.journeyStep + 1].label)} →</button>`
            : `<button type="button" class="btn btn-primary btn-sm" data-action="book">Book Your First Visit</button>`}
          <span style="font-size:12.5px;color:var(--ink-muted);font-weight:600;">Total visit: 45 min</span>
        </div>
        <div class="journey-duration-visual" aria-label="45-minute timeline progress">
          ${JOURNEY_STEPS.map((s, idx) => `
            <div class="duration-seg ${idx === state.journeyStep ? 'active' : idx < state.journeyStep ? 'completed' : ''}" style="flex:${s.minutes};"></div>
          `).join('')}
        </div>
      </div>

      <div class="journey-media">
        <img src="${current.image}" alt="${escapeHtml(current.alt)}" onerror="this.onerror=null;this.src='${fallback}';" />
      </div>
    `;

    const nextBtn = $('#journeyNextBtn', panel);
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        state.journeyStep += 1;
        renderJourney();
      });
    }

    bindBookingTriggers(panel);
  }

  /* ------------------------------------------------------------------------
     4. Centers Finder & Synced Interactive SVG Map
     ------------------------------------------------------------------------ */
  function getFilteredCenters() {
    const q = state.centerSearch.trim().toLowerCase();
    return CENTERS.filter((c) => {
      const matchesFilter = state.centerFilter === 'all' || c.tags.includes(state.centerFilter);
      const matchesQuery = !q
        || c.name.toLowerCase().includes(q)
        || c.neighborhood.toLowerCase().includes(q)
        || c.zip.includes(q)
        || c.address.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }

  function renderCenters() {
    const filtered = getFilteredCenters();
    const list = $('#centersList');
    const pinsLayer = $('#mapPinsLayer');
    const overlay = $('#mapOverlayCard');

    if (filtered.length > 0 && !filtered.some((c) => c.id === state.selectedCenterId)) {
      state.selectedCenterId = filtered[0].id;
    }

    if (filtered.length === 0) {
      list.innerHTML = `
        <div class="centers-empty">
          <p style="font-weight:700;color:var(--ink);margin-bottom:6px;">No centers match “${escapeHtml(state.centerSearch)}”</p>
          <p style="font-size:13.5px;margin-bottom:14px;">Try searching “Midtown”, “Oakridge”, or clear your filters.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="resetCentersBtn">Show All Centers</button>
        </div>
      `;
      $('#resetCentersBtn').addEventListener('click', () => {
        state.centerSearch = '';
        state.centerFilter = 'all';
        $('#centerSearch').value = '';
        $$('[data-center-filter]').forEach((p) => {
          const active = p.dataset.centerFilter === 'all';
          p.classList.toggle('active', active);
          p.setAttribute('aria-selected', String(active));
        });
        renderCenters();
      });
    } else {
      list.innerHTML = filtered.map((c) => {
        const active = c.id === state.selectedCenterId;
        return `
          <div class="center-card ${active ? 'active' : ''}" data-center-id="${c.id}" role="button" tabindex="0" aria-pressed="${active}">
            <div class="center-card-top">
              <div class="center-name">${escapeHtml(c.name)}</div>
              <span class="center-dist tabular">${escapeHtml(c.distance)}</span>
            </div>
            <div class="center-addr">${escapeHtml(c.address)} · ${escapeHtml(c.neighborhood)}</div>
            <div class="center-meta">
              ${c.urgent ? '<span class="badge badge-critical">Urgent Need</span>' : ''}
              ${c.type === 'mobile' ? '<span class="badge badge-low">Mobile Drive</span>' : '<span class="badge badge-optimal">Lounge</span>'}
              <span class="badge badge-neutral">${escapeHtml(c.wait)}</span>
            </div>
            <div class="center-foot">
              <span>${escapeHtml(c.hours)}</span>
              <span style="color:#FDA4AF;font-weight:700;">Needs: ${c.needs.map((n) => n.replace('-', '−')).join(', ')}</span>
            </div>
          </div>
        `;
      }).join('');

      $$('.center-card', list).forEach((card) => {
        const select = () => {
          state.selectedCenterId = card.dataset.centerId;
          renderCenters();
        };
        card.addEventListener('click', select);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select();
          }
        });
      });
    }

    // Render SVG Map Pins
    pinsLayer.innerHTML = CENTERS.map((c) => {
      const visible = filtered.some((f) => f.id === c.id);
      const active = c.id === state.selectedCenterId && visible;
      const color = c.urgent ? '#E11D48' : c.type === 'mobile' ? '#FBBF24' : '#F8FAFC';
      return `
        <g class="map-pin ${active ? 'active' : ''}" data-pin-id="${c.id}" style="opacity:${visible ? 1 : 0.22};" transform="translate(${c.x}, ${c.y})" role="button" tabindex="0" aria-label="${escapeHtml(c.name)}">
          <circle class="pin-ring" r="22" fill="none" stroke="${color}" stroke-width="2.5"/>
          <circle r="${active ? 15 : 11}" fill="#FFFFFF" filter="drop-shadow(0 3px 6px rgba(24,22,25,0.22))"/>
          <circle r="${active ? 10 : 7.5}" fill="${color}"/>
          <circle r="${active ? 3.5 : 2.5}" fill="#FFFFFF"/>
        </g>
      `;
    }).join('');

    $$('[data-pin-id]', pinsLayer).forEach((pin) => {
      pin.addEventListener('click', () => {
        state.selectedCenterId = pin.dataset.pinId;
        renderCenters();
      });
    });

    // Render active overlay card
    const activeCenter = CENTERS.find((c) => c.id === state.selectedCenterId) || CENTERS[0];
    overlay.innerHTML = `
      <div class="map-overlay-info">
        <h4>${escapeHtml(activeCenter.name)}</h4>
        <p>${escapeHtml(activeCenter.address)} · ${escapeHtml(activeCenter.wait)} · ${escapeHtml(activeCenter.distance)}</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-action="book" data-center="${activeCenter.id}">
        Book Here
      </button>
    `;
    bindBookingTriggers(overlay);
  }

  function initCenterControls() {
    $('#centerSearch').addEventListener('input', (e) => {
      state.centerSearch = e.target.value;
      renderCenters();
    });

    $$('[data-center-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.centerFilter = tab.dataset.centerFilter;
        $$('[data-center-filter]').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderCenters();
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  function renderFaqs() {
    const list = $('#faqList');
    list.innerHTML = FAQS.map((item, idx) => `
      <div class="faq-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0}" aria-controls="faq-panel-${idx}">
          <span>${escapeHtml(item.q)}</span>
          <span class="faq-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </span>
        </button>
        <div class="faq-answer" id="faq-panel-${idx}" style="max-height:${idx === 0 ? '300px' : '0px'}">
          <div class="faq-answer-inner">${escapeHtml(item.a)}</div>
        </div>
      </div>
    `).join('');

    $$('.faq-trigger', list).forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        const answer = $('.faq-answer', item);
        const isOpen = item.classList.contains('open');

        // Close siblings for clean reading focus
        $$('.faq-item.open', list).forEach((other) => {
          if (other !== item) {
            other.classList.remove('open');
            $('.faq-trigger', other).setAttribute('aria-expanded', 'false');
            $('.faq-answer', other).style.maxHeight = '0px';
          }
        });

        item.classList.toggle('open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
        answer.style.maxHeight = !isOpen ? `${answer.scrollHeight + 16}px` : '0px';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Multi-Step Donation Booking Modal
     ------------------------------------------------------------------------ */
  function openBooking(opts = {}) {
    state.booking.step = 1;
    state.booking.confirmedAppt = null;
    if (opts.blood) state.booking.bloodType = opts.blood;
    if (opts.center) state.booking.centerId = opts.center;

    const backdrop = $('#bookingBackdrop');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    renderBookingModal();
    setTimeout(() => {
      const closeBtn = $('#closeBookingBtn');
      if (closeBtn) closeBtn.focus();
    }, 60);
  }

  function closeBooking() {
    const backdrop = $('#bookingBackdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function renderBookingModal() {
    const b = state.booking;
    const stepLabel = $('#bookingStepLabel');
    const title = $('#bookingModalTitle');
    const body = $('#bookingModalBody');
    const days = getUpcomingDays(5);

    if (b.step === 1) {
      stepLabel.textContent = 'Step 1 of 3';
      title.textContent = 'Donation details';
      body.innerHTML = `
        <div class="modal-steps" aria-hidden="true">
          <div class="modal-step-bar active"></div>
          <div class="modal-step-bar"></div>
          <div class="modal-step-bar"></div>
        </div>

        <div class="field-group">
          <span class="field-label">What would you like to donate?</span>
          <div class="choice-grid-2">
            ${DONATION_TYPES.map((dt) => `
              <button type="button" class="choice-card ${b.donationType === dt.id ? 'selected' : ''}" data-dtype="${dt.id}">
                <strong>${escapeHtml(dt.name)}</strong>
                <span>${escapeHtml(dt.meta)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="field-group">
          <span class="field-label">Your blood type (optional)</span>
          <div class="choice-grid-4">
            ${BLOOD_ORDER.map((bt) => `
              <button type="button" class="choice-chip ${b.bloodType === bt ? 'selected' : ''}" data-btype="${bt}">${bt.replace('-', '−')}</button>
            `).join('')}
          </div>
          <button type="button" class="choice-chip ${b.bloodType === 'Unknown' ? 'selected' : ''}" data-btype="Unknown" style="width:100%;margin-top:8px;">
            I don’t know my blood type yet — test me at my visit
          </button>
        </div>

        <div class="modal-footer-actions">
          <span style="font-size:13px;color:var(--ink-muted);">Takes less than 90 seconds</span>
          <button type="button" class="btn btn-primary" id="bookNext1">Choose Location &amp; Time →</button>
        </div>
      `;

      $$('[data-dtype]', body).forEach((el) => {
        el.addEventListener('click', () => {
          b.donationType = el.dataset.dtype;
          renderBookingModal();
        });
      });
      $$('[data-btype]', body).forEach((el) => {
        el.addEventListener('click', () => {
          b.bloodType = el.dataset.btype;
          renderBookingModal();
        });
      });
      $('#bookNext1', body).addEventListener('click', () => {
        b.step = 2;
        renderBookingModal();
      });
      return;
    }

    if (b.step === 2) {
      stepLabel.textContent = 'Step 2 of 3';
      title.textContent = 'Pick a lounge & time';
      body.innerHTML = `
        <div class="modal-steps" aria-hidden="true">
          <div class="modal-step-bar done"></div>
          <div class="modal-step-bar active"></div>
          <div class="modal-step-bar"></div>
        </div>

        <div class="field-group">
          <label class="field-label" for="bookingCenterSelect">Donation center</label>
          <select id="bookingCenterSelect" class="select-input">
            ${CENTERS.map((c) => `
              <option value="${c.id}" ${b.centerId === c.id ? 'selected' : ''}>
                ${escapeHtml(c.name)} (${escapeHtml(c.distance)} · ${escapeHtml(c.wait)})
              </option>
            `).join('')}
          </select>
        </div>

        <div class="field-group">
          <span class="field-label">Select a day</span>
          <div class="day-strip">
            ${days.map((d) => `
              <button type="button" class="day-pill ${b.dateOffset === d.offset ? 'selected' : ''}" data-day-offset="${d.offset}">
                <small>${d.weekday}</small>
                <strong class="tabular">${d.dayNum}</strong>
                <small>${d.month}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="field-group">
          <span class="field-label">Available arrival times</span>
          <div class="time-grid">
            ${TIME_SLOTS.map((slot) => `
              <button type="button" class="choice-chip tabular ${b.timeSlot === slot ? 'selected' : ''}" data-slot="${slot}">${slot}</button>
            `).join('')}
          </div>
        </div>

        <div class="modal-footer-actions">
          <button type="button" class="btn btn-ghost" id="bookBack2">← Back</button>
          <button type="button" class="btn btn-primary" id="bookNext2">Your Contact Details →</button>
        </div>
      `;

      $('#bookingCenterSelect', body).addEventListener('change', (e) => {
        b.centerId = e.target.value;
      });
      $$('[data-day-offset]', body).forEach((el) => {
        el.addEventListener('click', () => {
          b.dateOffset = Number(el.dataset.dayOffset);
          renderBookingModal();
        });
      });
      $$('[data-slot]', body).forEach((el) => {
        el.addEventListener('click', () => {
          b.timeSlot = el.dataset.slot;
          renderBookingModal();
        });
      });
      $('#bookBack2', body).addEventListener('click', () => {
        b.step = 1;
        renderBookingModal();
      });
      $('#bookNext2', body).addEventListener('click', () => {
        b.step = 3;
        renderBookingModal();
      });
      return;
    }

    if (b.step === 3) {
      stepLabel.textContent = 'Step 3 of 3';
      title.textContent = 'Confirm your visit';
      body.innerHTML = `
        <div class="modal-steps" aria-hidden="true">
          <div class="modal-step-bar done"></div>
          <div class="modal-step-bar done"></div>
          <div class="modal-step-bar active"></div>
        </div>

        <form id="bookingDetailsForm" novalidate>
          <div class="field-group">
            <label class="field-label" for="donorName">Full name</label>
            <input type="text" id="donorName" class="text-input" placeholder="e.g., Priya Nair" value="${escapeHtml(b.fullName)}" autocomplete="name" required />
            <div class="field-error" id="errName">Please enter your full name.</div>
          </div>

          <div class="form-grid">
            <div class="field-group">
              <label class="field-label" for="donorEmail">Email address</label>
              <input type="email" id="donorEmail" class="text-input" placeholder="you@example.com" value="${escapeHtml(b.email)}" autocomplete="email" required />
              <div class="field-error" id="errEmail">Please enter a valid email address.</div>
            </div>
            <div class="field-group">
              <label class="field-label" for="donorPhone">Mobile number</label>
              <input type="tel" id="donorPhone" class="text-input" placeholder="(555) 234-5678" value="${escapeHtml(b.phone)}" autocomplete="tel" />
            </div>
          </div>

          <div class="field-group" style="display:grid;gap:10px;">
            <div class="toggle-row">
              <span>This is my first time donating</span>
              <button type="button" class="toggle-switch" role="switch" aria-checked="${b.firstTimer}" id="toggleFirstTimer" aria-label="First time donor"></button>
            </div>
            <div class="toggle-row">
              <span>Send me a calm SMS reminder 24h before</span>
              <button type="button" class="toggle-switch" role="switch" aria-checked="${b.smsReminder}" id="toggleSms" aria-label="SMS reminder"></button>
            </div>
          </div>

          <div class="modal-footer-actions">
            <button type="button" class="btn btn-ghost" id="bookBack3">← Back</button>
            <button type="submit" class="btn btn-primary">Confirm Appointment</button>
          </div>
        </form>
      `;

      $('#toggleFirstTimer', body).addEventListener('click', (e) => {
        b.firstTimer = !b.firstTimer;
        e.currentTarget.setAttribute('aria-checked', String(b.firstTimer));
      });
      $('#toggleSms', body).addEventListener('click', (e) => {
        b.smsReminder = !b.smsReminder;
        e.currentTarget.setAttribute('aria-checked', String(b.smsReminder));
      });
      $('#bookBack3', body).addEventListener('click', () => {
        b.fullName = $('#donorName').value;
        b.email = $('#donorEmail').value;
        b.phone = $('#donorPhone').value;
        b.step = 2;
        renderBookingModal();
      });

      $('#bookingDetailsForm', body).addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameEl = $('#donorName');
        const emailEl = $('#donorEmail');
        const phoneEl = $('#donorPhone');
        const nameVal = nameEl.value.trim();
        const emailVal = emailEl.value.trim();
        let valid = true;

        if (nameVal.length < 2) {
          nameEl.classList.add('error');
          $('#errName').classList.add('visible');
          valid = false;
        } else {
          nameEl.classList.remove('error');
          $('#errName').classList.remove('visible');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          emailEl.classList.add('error');
          $('#errEmail').classList.add('visible');
          valid = false;
        } else {
          emailEl.classList.remove('error');
          $('#errEmail').classList.remove('visible');
        }

        if (!valid) return;

        b.fullName = nameVal;
        b.email = emailVal;
        b.phone = phoneEl.value.trim();

        const center = CENTERS.find((c) => c.id === b.centerId) || CENTERS[0];
        const dayObj = days[b.dateOffset] || days[0];
        const dtype = DONATION_TYPES.find((d) => d.id === b.donationType) || DONATION_TYPES[0];

        const appt = {
          ref: generateRefCode(),
          name: b.fullName,
          email: b.email,
          bloodType: b.bloodType,
          donationType: b.donationType,
          donationName: dtype.name,
          centerId: center.id,
          centerName: center.name,
          centerAddress: center.address,
          dateLabel: dayObj.fullLabel,
          isoDate: dayObj.isoDate,
          timeSlot: b.timeSlot,
          firstTimer: b.firstTimer,
          createdAt: Date.now(),
        };

        if (window.backend) {
          const submit = e.target.querySelector('[type="submit"]');
          submit.disabled = true;
          try { await window.backend.addAppointment(appt); }
          catch (err) { console.error(err); showToast('Could not reach the server. Please try again.', 'error'); submit.disabled = false; return; }
        }
        state.appointments.unshift(appt);
        safeSave(STORAGE_KEYS.appointments, state.appointments);
        updatePortalBadge();
        b.confirmedAppt = appt;
        b.step = 4;
        renderBookingModal();
        showToast(`Booked! Confirmation ${appt.ref} saved to your Donor Portal.`, 'success');
      });
      return;
    }

    // Step 4: Instant Confirmation Pass
    const appt = b.confirmedAppt;
    stepLabel.textContent = 'Confirmed';
    title.textContent = 'You’re all set to save lives';
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
        <span class="badge badge-optimal">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          Digital pass ready
        </span>
        <span style="font-size:13px;color:var(--ink-muted);">Sent to ${escapeHtml(appt.email)}</span>
      </div>

      <div class="pass-card">
        <div class="pass-top">
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--ink-muted);">Check-in Reference</div>
            <div class="pass-code tabular">${escapeHtml(appt.ref)}</div>
          </div>
          ${renderQrSvg(appt.ref + appt.email)}
        </div>
        <dl class="pass-details">
          <div>
            <dt>Donor</dt>
            <dd>${escapeHtml(appt.name)}</dd>
          </div>
          <div>
            <dt>Donation Type</dt>
            <dd>${escapeHtml(appt.donationName)} (${appt.bloodType.replace('-', '−')})</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd class="tabular">${escapeHtml(appt.dateLabel)} · ${escapeHtml(appt.timeSlot)}</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>${escapeHtml(appt.centerName)}</dd>
          </div>
        </dl>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;">
        <button type="button" class="btn btn-secondary" id="downloadIcsBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Add to Calendar (.ics)
        </button>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-ghost" id="viewInPortalBtn">View in Portal</button>
          <button type="button" class="btn btn-primary" id="doneBookingBtn">Done</button>
        </div>
      </div>
    `;

    $('#downloadIcsBtn', body).addEventListener('click', () => downloadIcs(appt));
    $('#doneBookingBtn', body).addEventListener('click', closeBooking);
    $('#viewInPortalBtn', body).addEventListener('click', () => {
      closeBooking();
      openPortal();
    });
  }

  /* ------------------------------------------------------------------------
     7. Donor Portal Drawer
     ------------------------------------------------------------------------ */
  function updatePortalBadge() {
    const badge = $('#portalCount');
    const n = state.appointments.length;
    badge.textContent = String(n);
    badge.classList.toggle('hidden', n === 0);
  }

  function openPortal() {
    const backdrop = $('#portalBackdrop');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    renderPortal();
  }

  function closePortal() {
    const backdrop = $('#portalBackdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function renderPortal() {
    const body = $('#portalBody');
    const appts = state.appointments;
    const profile = safeLoad(STORAGE_KEYS.profile, { name: 'Alex Rivera', bloodType: 'O+' });
    const totalDonations = 3; // sample baseline history

    const history = [
      { date: 'Oct 14, 2026', type: 'Whole Blood', center: 'Midtown Lounge' },
      { date: 'Aug 08, 2026', type: 'Whole Blood', center: 'North Park Clinic' },
      { date: 'Jun 02, 2026', type: 'Platelets', center: 'Harborview Hub' },
    ];

    body.innerHTML = `
      <div class="portal-stat-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#FFB4BE;">Impact Summary</span>
          <span class="badge badge-critical">${escapeHtml(profile.bloodType)} Donor</span>
        </div>
        <div style="font-family:var(--font-display);font-size:1.45rem;margin-top:8px;">Welcome back, ${escapeHtml(profile.name)}</div>
        <div class="portal-stats-row">
          <div>
            <strong class="tabular">${totalDonations}</strong>
            <span>past visits</span>
          </div>
          <div>
            <strong class="tabular">${totalDonations * 3}</strong>
            <span>lives reached</span>
          </div>
          <div>
            <strong class="tabular">${appts.length}</strong>
            <span>upcoming</span>
          </div>
        </div>
      </div>

      <div class="portal-profile-box">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#FDA4AF;">Your Donor Profile</div>
        <div class="form-grid">
          <input type="text" id="portalProfileName" class="text-input" value="${escapeHtml(profile.name)}" placeholder="Your name" aria-label="Donor name" />
          <select id="portalProfileBlood" class="select-input" aria-label="Blood type">
            ${['O−','O+','A−','A+','B−','B+','AB−','AB+'].map((bt) => `<option value="${bt}" ${profile.bloodType === bt ? 'selected' : ''}>${bt}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="portalSaveProfile">Save Profile</button>
      </div>

      <div class="toggle-row">
        <span>Live blood-cell background motion</span>
        <button type="button" class="toggle-switch" role="switch" aria-checked="${!liveBgPaused}" id="portalBgToggle" aria-label="Toggle live canvas animation"></button>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="font-size:1rem;font-weight:700;">Upcoming appointments</h3>
          <button type="button" class="btn btn-primary btn-sm" id="portalNewBooking">+ Book New</button>
        </div>

        ${appts.length === 0 ? `
          <div class="centers-empty">
            <p style="font-weight:600;color:var(--ink);margin-bottom:4px;">No upcoming visits yet</p>
            <p style="font-size:13.5px;">Book a calm 45-minute slot to receive your digital check-in pass right here.</p>
          </div>
        ` : `
          <div style="display:grid;gap:12px;">
            ${appts.map((a, idx) => `
              <div class="appt-item">
                <div class="appt-item-head">
                  <strong style="color:#FDA4AF;letter-spacing:0.04em;" class="tabular">${escapeHtml(a.ref)}</strong>
                  <span class="badge badge-optimal">Confirmed</span>
                </div>
                <div style="font-weight:700;font-size:0.98rem;">${escapeHtml(a.donationName)} · ${a.bloodType.replace('-', '−')}</div>
                <div style="font-size:13.5px;color:var(--ink-secondary);margin-top:2px;">${escapeHtml(a.dateLabel)} at ${escapeHtml(a.timeSlot)}</div>
                <div style="font-size:13px;color:var(--ink-muted);margin-top:2px;">${escapeHtml(a.centerName)}</div>
                <div class="appt-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-ics-idx="${idx}">.ics Calendar</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-cancel-idx="${idx}" style="color:#FDA4AF;">Cancel</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h3 style="font-size:0.95rem;font-weight:700;">Recent history (sample)</h3>
          <a href="#appeals" class="btn btn-ghost btn-sm" id="portalAppealLink" style="color:#FDA4AF;">Request Blood →</a>
        </div>
        <div style="display:grid;gap:8px;">
          ${history.map((h) => `
            <div class="portal-history-item">
              <div>
                <strong style="color:#fff;">${escapeHtml(h.type)}</strong>
                <div style="font-size:12px;color:var(--ink-muted);">${escapeHtml(h.center)}</div>
              </div>
              <span class="tabular" style="font-size:12px;color:var(--ink-secondary);">${escapeHtml(h.date)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    $('#portalSaveProfile', body).addEventListener('click', () => {
      const nameVal = $('#portalProfileName', body).value.trim() || 'Alex Rivera';
      const bloodVal = $('#portalProfileBlood', body).value;
      safeSave(STORAGE_KEYS.profile, { name: nameVal, bloodType: bloodVal });
      renderPortal();
      showToast('Donor profile saved.', 'success');
    });

    $('#portalBgToggle', body).addEventListener('click', () => {
      toggleLiveBackground();
      $('#portalBgToggle', body).setAttribute('aria-checked', String(!liveBgPaused));
    });

    const appealLink = $('#portalAppealLink', body);
    if (appealLink) appealLink.addEventListener('click', closePortal);

    $('#portalNewBooking', body).addEventListener('click', () => {
      closePortal();
      openBooking();
    });

    $$('[data-ics-idx]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        downloadIcs(state.appointments[Number(btn.dataset.icsIdx)]);
      });
    });

    $$('[data-cancel-idx]', body).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.cancelIdx);
        if (window.backend) {
          btn.disabled = true;
          try { await window.backend.cancelAppointment(state.appointments[idx].ref); }
          catch (err) { console.error(err); showToast('Could not reach the server. Please try again.', 'error'); btn.disabled = false; return; }
        }
        const removed = state.appointments.splice(idx, 1)[0];
        safeSave(STORAGE_KEYS.appointments, state.appointments);
        updatePortalBadge();
        renderPortal();
        showToast(`Appointment ${removed.ref} cancelled.`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Global Bindings, Scroll Effects & Reveal Animations
     ------------------------------------------------------------------------ */
  function bindBookingTriggers(root = document) {
    $$('[data-action="book"]', root).forEach((el) => {
      if (el.dataset.boundBook === 'true') return;
      el.dataset.boundBook = 'true';
      el.addEventListener('click', () => {
        closeMobileMenu();
        openBooking({
          blood: el.dataset.blood || undefined,
          center: el.dataset.center || undefined,
        });
      });
    });
  }

  function closeMobileMenu() {
    const mobileNav = $('#mobileNav');
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    $('#openMobileMenu').setAttribute('aria-expanded', 'false');
  }

  function initChrome() {
    // Dismissible urgent bar
    const urgentBar = $('#urgentBar');
    if (safeLoad(STORAGE_KEYS.urgentDismissed, false)) {
      urgentBar.classList.add('is-hidden');
      document.body.classList.add('urgent-dismissed');
    }
    $('#closeUrgentBar').addEventListener('click', () => {
      urgentBar.classList.add('is-hidden');
      document.body.classList.add('urgent-dismissed');
      safeSave(STORAGE_KEYS.urgentDismissed, true);
    });

    // Sticky header elevation
    const header = $('#siteHeader');
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile drawer
    const mobileNav = $('#mobileNav');
    $('#openMobileMenu').addEventListener('click', () => {
      mobileNav.classList.add('open');
      mobileNav.setAttribute('aria-hidden', 'false');
      $('#openMobileMenu').setAttribute('aria-expanded', 'true');
    });
    $('#closeMobileMenu').addEventListener('click', closeMobileMenu);
    mobileNav.addEventListener('click', (e) => {
      if (e.target === mobileNav) closeMobileMenu();
    });
    $$('.mobile-nav-links a').forEach((a) => a.addEventListener('click', closeMobileMenu));
    $('#mobilePortalBtn').addEventListener('click', () => {
      closeMobileMenu();
      openPortal();
    });

    // Modals & Drawers
    $('#closeBookingBtn').addEventListener('click', closeBooking);
    $('#bookingBackdrop').addEventListener('click', (e) => {
      if (e.target === $('#bookingBackdrop')) closeBooking();
    });

    $('#openPortalBtn').addEventListener('click', openPortal);
    $('#closePortalBtn').addEventListener('click', closePortal);
    $('#portalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('#portalBackdrop')) closePortal();
    });

    // Escape closes active overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeBooking();
        closePortal();
        closeMobileMenu();
      }
    });

    // Newsletter form validation
    $('#newsletterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#newsletterEmail');
      const val = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showToast('Please enter a valid email address.', 'error');
        input.focus();
        return;
      }
      input.value = '';
      showToast('Subscribed! We’ll only reach out for urgent blood needs.', 'success');
    });
  }

  function initScrollReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 80px 0px' }
    );
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        el.classList.add('visible');
      } else {
        obs.observe(el);
      }
    });
    // Safety fallback so sections are never stuck hidden on instant anchor jumps
    setTimeout(() => {
      els.forEach((el) => el.classList.add('visible'));
    }, 1200);
  }

  function initLiveSyncTimestamp() {
    const mins = Math.max(2, new Date().getMinutes() % 15);
    const label = $('#supplyUpdatedLabel');
    if (label) {
      label.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        Updated ${mins} min ago
      `;
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function initMorphNav() {
    const nav = $('#primaryMorphNav');
    if (!nav) return;
    const items = $$('.morph-item', nav);
    if (items.length === 0) return;

    let scrollLockUntil = 0;

    function setActiveSection(id) {
      if (performance.now() < scrollLockUntil) return;
      const target = items.find((it) => it.dataset.navTarget === id);
      if (!target) return;
      items.forEach((it) => it.classList.toggle('active', it === target));
    }

    items.forEach((item) => {
      item.addEventListener('click', () => {
        scrollLockUntil = performance.now() + 900;
        items.forEach((it) => it.classList.toggle('active', it === item));
      });
    });

    // Scroll-spy syncs the active glowing button as you scroll
    const sections = items
      .map((it) => document.getElementById(it.dataset.navTarget))
      .filter(Boolean);

    if (sections.length > 0) {
      let ticking = false;
      const updateFromScroll = () => {
        ticking = false;
        if (performance.now() < scrollLockUntil) return;
        const marker = window.scrollY + window.innerHeight * 0.34;
        let current = sections[0].id;
        for (const sec of sections) {
          if (sec.offsetTop <= marker) current = sec.id;
        }
        setActiveSection(current);
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateFromScroll);
        }
      }, { passive: true });
      updateFromScroll();
    }
  }

  function initLottieStage() {
    const stage = $('#lottieStage');
    const player = $('#bloodDonorLottie');
    if (!stage || !player) return;

    const markReady = () => stage.classList.add('lottie-ready');
    player.addEventListener('ready', markReady);
    player.addEventListener('load', markReady);
    player.addEventListener('error', () => {
      stage.classList.remove('lottie-ready');
    });
  }

  /* ------------------------------------------------------------------------
     Extra Feature 1: Next Eligible Donation Calculator
     ------------------------------------------------------------------------ */
  function initEligibilityCalculator() {
    const dateInput = $('#lastDonationDate');
    const resultBox = $('#calcResultBox');
    if (!dateInput || !resultBox) return;

    // Default to 42 days ago so user sees a lively realistic countdown immediately
    const def = new Date();
    def.setDate(def.getDate() - 42);
    dateInput.value = def.toISOString().slice(0, 10);

    let activeType = 'whole';

    function renderCalc() {
      const info = CALC_INTERVALS[activeType];
      const baseStr = dateInput.value;
      const base = baseStr ? new Date(baseStr + 'T12:00:00') : new Date();
      const nextDate = new Date(base);
      nextDate.setDate(base.getDate() + info.days);

      const today = new Date();
      today.setHours(12, 0, 0, 0);
      const diffDays = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24));
      const readyNow = diffDays <= 0;

      const formatted = nextDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      resultBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#FDA4AF;">Next eligible ${escapeHtml(info.name)} date</span>
          <span class="badge ${readyNow ? 'badge-optimal' : 'badge-low'} tabular">${readyNow ? 'Eligible Today!' : `${diffDays} day${diffDays === 1 ? '' : 's'} remaining`}</span>
        </div>
        <div class="calc-date-big tabular">${readyNow ? 'Ready whenever you are' : escapeHtml(formatted)}</div>
        <div class="calc-meta-row">
          <span>Potential impact: <strong>up to ${info.livesPerYear} lives/year</strong></span>
          <button type="button" class="btn btn-primary btn-sm" data-action="book">${readyNow ? 'Book Today' : 'Plan Next Visit'}</button>
        </div>
      `;
      bindBookingTriggers(resultBox);
    }

    dateInput.addEventListener('change', renderCalc);
    $$('[data-calc-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeType = btn.dataset.calcType;
        $$('[data-calc-type]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderCalc();
      });
    });

    renderCalc();
  }

  /* ------------------------------------------------------------------------
     Extra Feature 2: Hydration Tracker & Iron Nutrition Guide
     ------------------------------------------------------------------------ */
  function initHydrationAndNutrition() {
    const glassesWrap = $('#hydrationGlasses');
    const badge = $('#hydrationBadge');
    const fill = $('#hydrationFill');
    const nutriList = $('#nutritionList');
    if (!glassesWrap || !nutriList) return;

    let count = Number(safeLoad(STORAGE_KEYS.hydration, 3)) || 0;
    let activeNutri = 'before';

    function renderHydration() {
      count = Math.max(0, Math.min(8, count));
      safeSave(STORAGE_KEYS.hydration, count);
      badge.textContent = count === 8 ? '8 / 8 Goal Met!' : `${count} / 8`;
      badge.className = `badge tabular ${count >= 8 ? 'badge-optimal' : count >= 4 ? 'badge-low' : 'badge-neutral'}`;
      fill.style.width = `${(count / 8) * 100}%`;

      glassesWrap.innerHTML = Array.from({ length: 8 }, (_, i) => `
        <button type="button" class="h-glass ${i < count ? 'filled' : ''}" data-glass="${i + 1}" aria-label="Set hydration to ${i + 1} glasses"></button>
      `).join('');

      $$('[data-glass]', glassesWrap).forEach((btn) => {
        btn.addEventListener('click', () => {
          count = Number(btn.dataset.glass);
          renderHydration();
          if (count === 8) showToast('Hydration goal hit! You’re ready for an effortless draw.', 'success');
        });
      });
    }

    $('#hydrationPlusBtn').addEventListener('click', () => {
      count = Math.min(8, count + 1);
      renderHydration();
      if (count === 8) showToast('8/8 glasses reached — great job!', 'success');
    });
    $('#hydrationMinusBtn').addEventListener('click', () => {
      count = Math.max(0, count - 1);
      renderHydration();
    });
    $('#hydrationResetBtn').addEventListener('click', () => {
      count = 0;
      renderHydration();
    });

    function renderNutri() {
      const items = NUTRITION_DATA[activeNutri] || [];
      nutriList.innerHTML = items.map((item) => `
        <li class="nutrition-item">
          <span class="nutrition-dot ${activeNutri === 'avoid' ? 'avoid' : ''}" aria-hidden="true"></span>
          <span><strong>${escapeHtml(item.title)}:</strong> ${escapeHtml(item.desc)}</span>
        </li>
      `).join('');
    }

    $$('[data-nutri]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNutri = btn.dataset.nutri;
        $$('[data-nutri]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderNutri();
      });
    });

    renderHydration();
    renderNutri();
  }

  /* ------------------------------------------------------------------------
     Extra Feature 3: Emergency Blood Request & Live Appeals Board
     ------------------------------------------------------------------------ */
  function initUrgentAppeals() {
    const form = $('#appealForm');
    const feed = $('#appealsFeed');
    const badge = $('#appealsCountBadge');
    if (!form || !feed) return;

    let appeals = safeLoad(STORAGE_KEYS.appeals, null);
    if (!Array.isArray(appeals) || appeals.length === 0) {
      appeals = DEFAULT_APPEALS.slice();
    }

    function renderAppeals() {
      badge.textContent = `${appeals.length} active appeal${appeals.length === 1 ? '' : 's'}`;
      feed.innerHTML = appeals.map((ap, idx) => {
        const badgeCls = ap.urgency === 'critical' ? 'badge-critical' : ap.urgency === 'urgent' ? 'badge-low' : 'badge-optimal';
        const label = ap.urgency === 'critical' ? 'Critical · 6h' : ap.urgency === 'urgent' ? 'Urgent · 24h' : 'Scheduled';
        return `
          <article class="appeal-card">
            <div class="appeal-head">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="appeal-type-badge">${escapeHtml(ap.bloodType.replace('-', '−'))}</span>
                <div>
                  <div class="appeal-title">${escapeHtml(ap.hospital)}</div>
                  <div class="appeal-meta tabular">${escapeHtml(ap.units)} unit${ap.units === '1' ? '' : 's'} · ${escapeHtml(ap.component)} · ${escapeHtml(ap.posted)}</div>
                </div>
              </div>
              <span class="badge ${badgeCls}">${label}</span>
            </div>
            <div class="appeal-actions">
              <button type="button" class="btn btn-primary btn-sm" data-action="book" data-blood="${escapeHtml(ap.bloodType)}">Respond &amp; Book</button>
              <button type="button" class="btn btn-secondary btn-sm" data-share-idx="${idx}">Copy Share Link</button>
              <a href="tel:${escapeHtml(ap.phone)}" class="btn btn-ghost btn-sm tabular">${escapeHtml(ap.phone)}</a>
              ${!ap.sample ? `<button type="button" class="btn btn-ghost btn-sm" data-del-appeal="${idx}" style="margin-left:auto;color:#FDA4AF;">Remove</button>` : ''}
            </div>
          </article>
        `;
      }).join('');

      bindBookingTriggers(feed);

      $$('[data-share-idx]', feed).forEach((btn) => {
        btn.addEventListener('click', () => {
          const ap = appeals[Number(btn.dataset.shareIdx)];
          const text = `URGENT BLOOD APPEAL (${ap.bloodType.replace('-', '−')} ${ap.component}, ${ap.units} units) — ${ap.hospital}. Call ${ap.phone} to help via Kindred Blood.`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => showToast('Appeal text copied to clipboard!', 'success')).catch(() => showToast('Ready to share appeal.', 'success'));
          } else {
            showToast('Appeal link ready to share.', 'success');
          }
        });
      });

      $$('[data-del-appeal]', feed).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const ap = appeals[Number(btn.dataset.delAppeal)];
          if (window.backend && ap.dbId) {
            try { await window.backend.removeAppeal(ap.dbId); }
            catch (err) { console.error(err); showToast('Could not reach the server. Please try again.', 'error'); return; }
          }
          appeals.splice(appeals.indexOf(ap), 1);
          safeSave(STORAGE_KEYS.appeals, appeals);
          renderAppeals();
          showToast('Blood request removed.');
        });
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const hospitalEl = $('#appealHospital');
      const phoneEl = $('#appealPhone');
      const hospital = hospitalEl.value.trim();
      const phone = phoneEl.value.trim();
      if (hospital.length < 3 || phone.length < 7) {
        showToast('Please enter a hospital name and contact phone.', 'error');
        return;
      }

      const newAppeal = {
        id: `APL-${Math.floor(400 + Math.random() * 599)}`,
        hospital,
        phone,
        bloodType: $('#appealBlood').value,
        units: $('#appealUnits').value,
        component: $('#appealComponent').value,
        urgency: $('#appealUrgency').value,
        posted: 'Just now',
        sample: false,
      };
      if (window.backend) {
        try { newAppeal.dbId = await window.backend.addAppeal(newAppeal); }
        catch (err) { console.error(err); showToast('Could not reach the server. Please try again.', 'error'); return; }
      }
      appeals.unshift(newAppeal);
      safeSave(STORAGE_KEYS.appeals, appeals);
      hospitalEl.value = '';
      phoneEl.value = '';
      renderAppeals();
      showToast(`Urgent appeal ${newAppeal.id} published to the live feed!`, 'success');
    });

    renderAppeals();
    if (window.backend) {
      window.backend.listAppeals().then((remote) => {
        appeals = remote.concat(DEFAULT_APPEALS);
        renderAppeals();
      }).catch(console.error);
    }
  }

  /* ------------------------------------------------------------------------
     Extra Feature 4: Personalized Donor Pledge Card Generator (PNG Export)
     ------------------------------------------------------------------------ */
  function initPledgeGenerator() {
    const nameInput = $('#pledgeName');
    const bloodSelect = $('#pledgeBlood');
    const pcName = $('#pcName');
    const pcType = $('#pcType');
    const dlBtn = $('#downloadPledgeBtn');
    const copyBtn = $('#copyPledgeBtn');
    if (!nameInput || !bloodSelect || !dlBtn) return;

    function syncPreview() {
      pcName.textContent = nameInput.value.trim() || 'Proud Donor';
      pcType.textContent = bloodSelect.value;
    }

    nameInput.addEventListener('input', syncPreview);
    bloodSelect.addEventListener('change', syncPreview);

    copyBtn.addEventListener('click', () => {
      const name = nameInput.value.trim() || 'I';
      const bt = bloodSelect.value;
      const msg = `${name} pledged to donate ${bt} blood with Kindred Blood Network — 45 minutes can help save up to 3 lives!`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(() => showToast('Pledge quote copied!', 'success')).catch(() => showToast('Pledge quote ready!', 'success'));
      } else {
        showToast('Pledge quote copied!', 'success');
      }
    });

    dlBtn.addEventListener('click', () => {
      const name = nameInput.value.trim() || 'Proud Donor';
      const bt = bloodSelect.value;
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext('2d');

      // Rich ruby gradient background
      const grad = ctx.createLinearGradient(0, 0, 960, 540);
      grad.addColorStop(0, '#4A0817');
      grad.addColorStop(0.55, '#9F1239');
      grad.addColorStop(1, '#2B040D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 960, 540);

      // Soft ambient highlight
      const glow = ctx.createRadialGradient(800, 90, 20, 800, 90, 360);
      glow.addColorStop(0, 'rgba(251, 113, 133, 0.42)');
      glow.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 960, 540);

      // Outer border
      ctx.strokeStyle = 'rgba(255, 190, 202, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, 912, 492);

      // Top text
      ctx.fillStyle = '#FECDD3';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('KINDRED · BLOOD DONOR PLEDGE', 64, 88);

      // Blood type pill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(776, 54, 120, 54);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(bt, 836, 92);
      ctx.textAlign = 'left';

      // Quote
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 42px Georgia, serif';
      ctx.fillText('“I pledge to give 45 minutes', 64, 232);
      ctx.fillText('to help save three lives.”', 64, 286);

      // Name
      ctx.fillStyle = '#FFE4E6';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText(name, 64, 376);

      // Footer
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(64, 434);
      ctx.lineTo(896, 434);
      ctx.stroke();

      ctx.fillStyle = '#FECDD3';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('MEMBER #KND-2026', 64, 472);
      ctx.textAlign = 'right';
      ctx.fillText('KINDRED BLOOD NETWORK', 896, 472);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `kindred-pledge-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Pledge card downloaded as PNG!', 'success');
    });

    syncPreview();
  }

  /* ------------------------------------------------------------------------
     Extra Feature 5: Live Background Pause / Resume Control
     ------------------------------------------------------------------------ */
  function toggleLiveBackground() {
    liveBgPaused = !liveBgPaused;
    safeSave(STORAGE_KEYS.liveBgPaused, liveBgPaused);
    const btn = $('#footerCanvasToggle');
    if (btn) btn.textContent = liveBgPaused ? 'Resume Live Background' : 'Pause Live Background';
    showToast(liveBgPaused ? 'Live background paused.' : 'Live background resumed.');
  }

  function initLiveBloodCanvas() {
    const canvas = $('#live-bg');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    liveBgPaused = Boolean(safeLoad(STORAGE_KEYS.liveBgPaused, false));

    const footerBtn = $('#footerCanvasToggle');
    if (footerBtn) {
      footerBtn.textContent = liveBgPaused ? 'Resume Live Background' : 'Pause Live Background';
      footerBtn.addEventListener('click', toggleLiveBackground);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let pulseX = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetPX = 0;
    let targetPY = 0;

    const erythrocytes = [];
    const platelets = [];
    const leukocytes = [];
    const mitosisClusters = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      targetPX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetPY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    }, { passive: true });
    resize();

    // 1) 3D-shaded biconcave red blood cells (erythrocytes) with perspective tilt & tumble
    class Erythrocyte {
      constructor(layer) {
        this.layer = layer; // 0: far, 1: mid, 2: near macro
        this.reset(true);
      }
      reset(initial = false) {
        const scales = [0.55, 0.92, 1.48];
        const baseR = 13 + Math.random() * 14;
        this.radius = baseR * scales[this.layer];
        this.x = Math.random() * (width + 120) - 60;
        this.y = initial ? Math.random() * height : height + this.radius * 2 + Math.random() * 60;
        this.vx = (0.18 + Math.random() * 0.32) * (this.layer === 2 ? 1.25 : 0.7) * (Math.random() > 0.35 ? 1 : -1);
        this.vy = -(0.22 + Math.random() * 0.42) * (0.65 + this.layer * 0.42);
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.009;
        this.tilt = 0.48 + Math.random() * 0.42; // elliptical perspective
        this.tiltPhase = Math.random() * Math.PI * 2;
        this.tiltSpeed = 0.008 + Math.random() * 0.012;
        this.alpha = [0.22, 0.4, 0.52][this.layer];
        this.parallax = [8, 18, 30][this.layer];
      }
      update() {
        this.x += this.vx + Math.sin(time * 0.008 + this.tiltPhase) * 0.14;
        this.y += this.vy;
        this.angle += this.spin;
        this.tiltPhase += this.tiltSpeed;
        if (this.y < -this.radius * 2.5 || this.x < -140 || this.x > width + 140) {
          this.reset(false);
        }
      }
      draw() {
        const px = this.x + pointerX * this.parallax;
        const py = this.y + pointerY * this.parallax * 0.7;
        const distPulse = Math.max(0, 1 - Math.abs(px - pulseX) / 150);
        const r = this.radius;
        const squeezeY = 0.52 + Math.sin(this.tiltPhase) * 0.32 * this.tilt;
        const glowBoost = distPulse * 0.2;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.angle);
        ctx.scale(1, Math.max(0.32, squeezeY));

        // Soft rim aura when oxygenated or hit by pulse
        const halo = ctx.createRadialGradient(0, 0, r * 0.65, 0, 0, r * 1.48);
        halo.addColorStop(0, `rgba(225, 29, 72, ${(this.alpha * 0.36 + glowBoost).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // Main biconcave erythrocyte body
        const bodyGrad = ctx.createRadialGradient(-r * 0.24, -r * 0.26, r * 0.08, 0, 0, r);
        bodyGrad.addColorStop(0, `rgba(110, 10, 28, ${(this.alpha * 0.92).toFixed(3)})`);
        bodyGrad.addColorStop(0.42, `rgba(186, 22, 56, ${(this.alpha * 0.98 + glowBoost).toFixed(3)})`);
        bodyGrad.addColorStop(0.76, `rgba(244, 63, 94, ${(this.alpha + glowBoost * 1.2).toFixed(3)})`);
        bodyGrad.addColorStop(1, `rgba(136, 12, 34, ${(this.alpha * 0.95).toFixed(3)})`);
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // Deep concave center dimple
        const dimple = ctx.createRadialGradient(r * 0.04, r * 0.04, r * 0.05, 0, 0, r * 0.52);
        dimple.addColorStop(0, `rgba(54, 4, 14, ${(this.alpha * 0.95).toFixed(3)})`);
        dimple.addColorStop(0.72, `rgba(104, 10, 28, ${(this.alpha * 0.55).toFixed(3)})`);
        dimple.addColorStop(1, 'rgba(104, 10, 28, 0)');
        ctx.fillStyle = dimple;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
        ctx.fill();

        // Crisp curved oxygen specular sheen along the rim
        ctx.strokeStyle = `rgba(255, 212, 220, ${(this.alpha * 0.58 + glowBoost).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, r * 0.085);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78, Math.PI * 1.08, Math.PI * 1.62);
        ctx.stroke();

        ctx.restore();
      }
    }

    // 2) Blood Cell Formation (Hematopoiesis / Mitosis Progenitor Division Clusters)
    class MitosisCluster {
      constructor(nx, ny, radius) {
        this.nx = nx;
        this.ny = ny;
        this.radius = radius;
        this.phase = Math.random() * Math.PI * 2;
        this.speed = 0.008 + Math.random() * 0.005;
        this.rot = Math.random() * Math.PI * 2;
      }
      update() {
        this.phase += this.speed;
        this.rot += 0.0018;
      }
      draw() {
        const cx = this.nx * width + pointerX * 14;
        const cy = this.ny * height + pointerY * 10;
        const cycle = (Math.sin(this.phase) + 1) * 0.5; // 0 = unified, 1 = dividing
        const sep = cycle * this.radius * 0.92;
        const r = this.radius * (1 - cycle * 0.14);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.rot);

        // Soft glowing stem-cell niche halo
        const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, this.radius * 2.5);
        aura.addColorStop(0, 'rgba(251, 113, 133, 0.18)');
        aura.addColorStop(0.5, 'rgba(225, 29, 72, 0.07)');
        aura.addColorStop(1, 'rgba(225, 29, 72, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Translucent dividing membrane bridge
        if (cycle > 0.12) {
          const bridgeAlpha = (1 - Math.abs(cycle - 0.5) * 1.4) * 0.28;
          if (bridgeAlpha > 0.02) {
            ctx.fillStyle = `rgba(251, 113, 133, ${bridgeAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, sep + r * 0.3, r * (0.72 - cycle * 0.32), 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Draw two forming daughter erythrocytes
        for (const dir of [-1, 1]) {
          const dx = dir * sep;
          const cellGrad = ctx.createRadialGradient(dx - r * 0.2, -r * 0.2, r * 0.05, dx, 0, r);
          cellGrad.addColorStop(0, 'rgba(254, 205, 211, 0.42)');
          cellGrad.addColorStop(0.45, 'rgba(225, 29, 72, 0.38)');
          cellGrad.addColorStop(0.85, 'rgba(159, 18, 57, 0.34)');
          cellGrad.addColorStop(1, 'rgba(90, 8, 24, 0.12)');
          ctx.fillStyle = cellGrad;
          ctx.beginPath();
          ctx.arc(dx, 0, r, 0, Math.PI * 2);
          ctx.fill();

          // Glowing nucleus / forming dimple ring
          ctx.strokeStyle = 'rgba(255, 228, 230, 0.26)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(dx, 0, r * 0.42, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(dx, 0, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // 3) Translucent Leukocytes (White Blood Cells) with frosted membrane & soft nucleus
    class Leukocyte {
      constructor() {
        this.reset(true);
      }
      reset(initial = false) {
        this.radius = 20 + Math.random() * 14;
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 60;
        this.vy = -(0.14 + Math.random() * 0.2);
        this.vx = (Math.random() - 0.5) * 0.22;
        this.phase = Math.random() * Math.PI * 2;
      }
      update() {
        this.y += this.vy;
        this.x += this.vx + Math.sin(time * 0.006 + this.phase) * 0.12;
        if (this.y < -70) this.reset(false);
      }
      draw() {
        const px = this.x + pointerX * 16;
        const py = this.y + pointerY * 12;
        const r = this.radius;

        ctx.save();
        ctx.translate(px, py);

        const membrane = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
        membrane.addColorStop(0, 'rgba(255, 240, 244, 0.18)');
        membrane.addColorStop(0.7, 'rgba(254, 205, 211, 0.08)');
        membrane.addColorStop(1, 'rgba(255, 255, 255, 0.16)');
        ctx.fillStyle = membrane;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 228, 230, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Multi-lobed soft nucleus
        ctx.fillStyle = 'rgba(254, 205, 211, 0.14)';
        for (let i = 0; i < 3; i++) {
          const a = this.phase + i * 2.1;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, r * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4) Shimmering Platelet & Plasma micro-particles
    class Platelet {
      constructor() {
        this.reset(true);
      }
      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : height + 16;
        this.size = 1.5 + Math.random() * 2.8;
        this.vy = -(0.35 + Math.random() * 0.85);
        this.vx = 0.08 + Math.random() * 0.35;
        this.twinkle = Math.random() * Math.PI * 2;
        this.amber = Math.random() > 0.45;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.twinkle += 0.04;
        if (this.y < -20 || this.x > width + 20) this.reset(false);
      }
      draw() {
        const a = 0.18 + Math.sin(this.twinkle) * 0.14;
        ctx.fillStyle = this.amber
          ? `rgba(253, 210, 140, ${a.toFixed(3)})`
          : `rgba(255, 190, 205, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.size * 1.35, this.size * 0.72, this.twinkle * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Populate layered hematopoiesis scene
    for (let i = 0; i < 14; i++) erythrocytes.push(new Erythrocyte(0));
    for (let i = 0; i < 14; i++) erythrocytes.push(new Erythrocyte(1));
    for (let i = 0; i < 6; i++) erythrocytes.push(new Erythrocyte(2));
    for (let i = 0; i < 5; i++) leukocytes.push(new Leukocyte());
    for (let i = 0; i < 42; i++) platelets.push(new Platelet());

    // Place gentle mitosis/formation clusters around edges for balanced framing
    mitosisClusters.push(
      new MitosisCluster(0.11, 0.34, 34),
      new MitosisCluster(0.89, 0.26, 38),
      new MitosisCluster(0.84, 0.78, 30),
      new MitosisCluster(0.14, 0.82, 26)
    );

    // Subtle organic branching capillary fibrin filaments along viewport sides
    function drawCapillaryNetwork() {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.085)';
      ctx.lineWidth = 1.6;

      // Left vascular curve + branch
      ctx.beginPath();
      ctx.moveTo(-20, height * 0.12);
      ctx.bezierCurveTo(width * 0.14, height * 0.3, width * 0.06, height * 0.62, width * 0.18, height + 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(width * 0.09, height * 0.34);
      ctx.quadraticCurveTo(width * 0.19, height * 0.44, width * 0.26, height * 0.39);
      ctx.stroke();

      // Right vascular curve + branch
      ctx.beginPath();
      ctx.moveTo(width + 20, height * 0.16);
      ctx.bezierCurveTo(width * 0.84, height * 0.36, width * 0.94, height * 0.66, width * 0.82, height + 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(width * 0.89, height * 0.62);
      ctx.quadraticCurveTo(width * 0.78, height * 0.54, width * 0.72, height * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    // Soft sweeping arterial pressure wave (P-Q-R-S-T EKG pulse)
    function drawHeartbeatWave() {
      const midY = height * 0.52;
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 110, 140, 0.14)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(244, 63, 94, 0.4)';
      ctx.shadowBlur = 10;

      for (let x = 0; x <= width; x += 4) {
        const dist = x - pulseX;
        let offsetY = 0;
        if (Math.abs(dist) < 58) {
          const t = dist / 58;
          if (t > -0.8 && t < -0.45) {
            offsetY = -Math.sin(((t + 0.8) / 0.35) * Math.PI) * 9; // P wave
          } else if (t >= -0.2 && t <= 0.22) {
            offsetY = -Math.sin((t / 0.22) * Math.PI) * 38 * (1 - Math.abs(t) * 1.4); // QRS spike
          } else if (t > 0.36 && t < 0.82) {
            offsetY = -Math.sin(((t - 0.36) / 0.46) * Math.PI) * 13; // T wave
          }
        }
        if (x === 0) ctx.moveTo(x, midY + offsetY);
        else ctx.lineTo(x, midY + offsetY);
      }
      ctx.stroke();
      ctx.restore();

      pulseX += 2.6;
      if (pulseX > width + 110) pulseX = -110;
    }

    // Flowing warm plasma light currents
    function drawPlasmaCurrents() {
      const g1 = ctx.createRadialGradient(
        width * 0.22 + Math.sin(time * 0.004) * 50,
        height * 0.28 + Math.cos(time * 0.003) * 40,
        20,
        width * 0.22,
        height * 0.28,
        Math.max(width, height) * 0.48
      );
      g1.addColorStop(0, 'rgba(225, 29, 72, 0.24)');
      g1.addColorStop(0.55, 'rgba(136, 19, 55, 0.08)');
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.82 + Math.cos(time * 0.0035) * 45,
        height * 0.72 + Math.sin(time * 0.004) * 35,
        20,
        width * 0.82,
        height * 0.72,
        Math.max(width, height) * 0.42
      );
      g2.addColorStop(0, 'rgba(244, 63, 94, 0.16)');
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
    }

    function renderFrame() {
      time += 1;
      pointerX += (targetPX - pointerX) * 0.04;
      pointerY += (targetPY - pointerY) * 0.04;

      ctx.clearRect(0, 0, width, height);
      drawPlasmaCurrents();
      drawCapillaryNetwork();
      drawHeartbeatWave();

      for (const p of platelets) { p.update(); p.draw(); }
      for (const m of mitosisClusters) { m.update(); m.draw(); }
      for (const c of erythrocytes) {
        if (c.layer === 0) { c.update(); c.draw(); }
      }
      for (const w of leukocytes) { w.update(); w.draw(); }
      for (const c of erythrocytes) {
        if (c.layer >= 1) { c.update(); c.draw(); }
      }
    }

    if (prefersReducedMotion()) {
      pulseX = width * 0.52;
      renderFrame();
      return;
    }

    function animate() {
      if (!liveBgPaused) {
        renderFrame();
      }
      liveBgRafId = requestAnimationFrame(animate);
    }

    renderFrame();
    animate();
  }

  function runHeroChoreography() {
    if (prefersReducedMotion()) return;
    const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
    const seq = [
      ['.site-header', [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(0)' }], 520, 0],
      ['.hero-light-ray', [{ opacity: 0, transform: 'rotate(-23deg) scaleX(0.2)' }, { opacity: 1, transform: 'rotate(-23deg) scaleX(1)' }], 900, 40],
      ['.hero-kicker', [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], 560, 80],
      ['.hero-title-sans', [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }], 680, 160],
      ['.hero-title-serif', [{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(7px) drop-shadow(0 6px 28px rgba(225,29,72,0.26))' }, { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px) drop-shadow(0 6px 28px rgba(225,29,72,0.26))' }], 780, 280],
      ['.hero-subtitle-centered', [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], 600, 380],
      ['.hero-actions-centered', [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], 580, 480],
      ['.hero-divider', [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }], 680, 560],
    ];

    seq.forEach(([sel, frames, duration, delay]) => {
      const el = $(sel);
      if (el && el.animate) {
        el.animate(frames, { duration, delay, easing: ease });
      }
    });

    $$('.hero-stat-col').forEach((col, i) => {
      if (col.animate) {
        col.animate(
          [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 540, delay: 640 + i * 80, easing: ease }
        );
      }
    });
  }

  function initIntroEntrance() {
    const curtain = $('#introCurtain');
    if (!curtain) {
      document.body.classList.add('intro-done');
      return;
    }

    if (prefersReducedMotion()) {
      curtain.remove();
      document.body.classList.add('intro-done');
      return;
    }

    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      curtain.classList.add('is-leaving');
      document.body.classList.add('intro-done');
      runHeroChoreography();
      setTimeout(() => curtain.remove(), 820);
    };

    curtain.addEventListener('click', finish, { once: true });
    // Quick cinematic opening (~1.05s) so visitors never feel delayed
    setTimeout(finish, 1050);
  }

  function init() {
    initIntroEntrance();
    initLiveBloodCanvas();
    initChrome();
    initMorphNav();
    initSupplyControls();
    renderBloodGrid();
    renderCompatibility();
    renderEligibility();
    renderChecklist();
    initEligibilityCalculator();
    initHydrationAndNutrition();
    initJourneyTabs();
    renderJourney();
    initCenterControls();
    renderCenters();
    initUrgentAppeals();
    initPledgeGenerator();
    renderFaqs();
    initLottieStage();
    updatePortalBadge();
    bindBookingTriggers(document);
    initScrollReveal();
    initLiveSyncTimestamp();
    if (window.backend) {
      window.backend.listAppointments().then((list) => {
        state.appointments = list;
        safeSave(STORAGE_KEYS.appointments, list);
        updatePortalBadge();
      }).catch(console.error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
