window.PORTFOLIO_DATA = (() => {
  const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const liteNet = Boolean(conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));
  const imgW = (liteNet || window.innerWidth <= 820) ? 960 : 1440;
  const imgQ = (liteNet || window.innerWidth <= 820) ? 78 : 82;
  const HX = u => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u) + `&w=${imgW}&q=${imgQ}`;

  return {
    email: 'shrikantrajgor0@gmail.com',
    assets: {
      plate: 'assets/hero-plate-hd.jpg?v=4',
      casePlate: 'assets/case-plate.jpg?v=6',
      cut: 'assets/hero-cut-hd.png?v=4',
      badgePhoto: 'assets/badge-photo.jpg?v=4',
      badge: 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(CF + 'hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png') + '&w=1200&q=85'
    },
    cases: [
      {
        title: 'RAJGOR DIGITALS',
        rows: ['HTML5 • CSS3 • JAVASCRIPT', 'FREELANCE WEB STUDIO', '2024 – PRESENT'],
        key: '// rajgor digitals',
        text: '— founded and managed a freelance web studio delivering paid responsive websites for local businesses.',
        repo: 'https://github.com/Rajgor-Digitals/Rajgor-Digitals'
      },
      {
        title: 'MAJAMAMEET',
        rows: ['PHP • MYSQL • JAVASCRIPT', 'EVENT TICKET & QR APP', '2025'],
        key: '// majamameet',
        text: '— full-stack event participant management web app with QR-based validation replacing manual entry.',
        repo: 'https://github.com/Rajgor-Digitals/Majamameet'
      },
      {
        title: 'AKSHAT FASHION',
        rows: ['HTML5 • CSS3 • RESPONSIVE UI', 'CLIENT RETAIL WEBSITE', '2025'],
        key: '// new akshat fashion',
        text: '— responsive retail & fashion showcase website built under Rajgor Digitals for clean product browsing.',
        repo: 'https://github.com/Rajgor-Digitals/New-Akshat-Fashion'
      }
    ]
  };
})();
