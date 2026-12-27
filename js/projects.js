window.PORTFOLIO_DATA = (() => {
  const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const liteNet = Boolean(conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));
  const imgW = (liteNet || window.innerWidth <= 820) ? 960 : 1440;
  const imgQ = (liteNet || window.innerWidth <= 820) ? 78 : 82;
  const HX = u => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u) + `&w=${imgW}&q=${imgQ}`;

  return {
    email: 'hello@shrikant.dev',
    assets: {
      plate: 'assets/hero-plate-hd.jpg?v=4',
      casePlate: 'assets/case-plate.jpg?v=6',
      cut: 'assets/hero-cut-hd.png?v=4',
      badgePhoto: 'assets/badge-photo.jpg?v=4',
      badge: 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(CF + 'hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png') + '&w=1200&q=85'
    },
    cases: [
      {
        title: 'DEVFLOW CLOUD',
        rows: ['REACT • NODE.JS • MONGODB', 'FULL-STACK WEB APP', '2026'],
        key: '// devflow cloud',
        text: '— a full-stack team sprint & API monitor built with React, Express, and JWT auth.',
        repo: 'https://github.com/shrikant/devflow-cloud'
      },
      {
        title: 'NEURAL NOTES',
        rows: ['PYTHON • FASTAPI • SQLITE', 'AI STUDY ASSISTANT', '2026'],
        key: '// neural notes',
        text: '— a BCA semester study tool that turns lecture PDFs into indexed flashcards and quizzes.',
        repo: 'https://github.com/shrikant/neural-notes'
      },
      {
        title: 'CAMPUS PULSE',
        rows: ['NEXT.JS • POSTGRES • DOCKER', 'CAMPUS PORTAL API', '2025'],
        key: '// campus pulse',
        text: '— an automated attendance, timetable, and noticeboard portal for college departments.',
        repo: 'https://github.com/shrikant/campus-pulse'
      }
    ]
  };
})();
