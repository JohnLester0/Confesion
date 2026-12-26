const $ = (id) => document.getElementById(id);

const show = (id) => {
  document.querySelectorAll('.screen').forEach((screen) => {
    screen.classList.remove('active');
  });
  $(id).classList.add('active');
};

/* ===== Encoding: UTF-8 safe, URL-safe Base64 (supports emoji) ===== */
function encode(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function decode(str) {
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(bin, (character) => character.charCodeAt(0))
    )
  );
}

/* ===== Creator: build and copy the link ===== */
$('create').onclick = () => {
  const data = {
    to: $('to').value.trim(),
    from: $('from').value.trim(),
    q: $('q').value.trim(),
    text: $('text').value.trim()
  };

  if (!data.to || !data.from || !data.q || !data.text) {
    $('error').textContent = 'Please fill in every field first.';
    return;
  }

  $('error').textContent = '';

  const url =
    location.href.split('#')[0] +
    '#letter=' +
    encode(data);

  $('link').value = $('preview').href = url;
  $('result').style.display = 'block';

  if (location.protocol === 'file:') {
    $('error').textContent =
      'This link only works on this device. Host the files online before sending.';
  }
};

// Hide an outdated link when anything is edited
['to', 'from', 'q', 'text'].forEach((id) => {
  $(id).addEventListener('input', () => {
    $('result').style.display = 'none';
  });
});

$('copy').onclick = async () => {
  let ok = true;

  try {
    await navigator.clipboard.writeText($('link').value);
  } catch {
    $('link').select();
    ok = document.execCommand('copy');
  }

  $('copy').textContent =
    ok ? 'Copied!' : 'Press and hold the link to copy';

  setTimeout(() => {
    $('copy').textContent = 'Copy link';
  }, 2000);
};

/* ===== Recipient: No reactions and Yes reveals ===== */
let letterData;
const noReactions = [
  'Are you sure?',
  'Think again! 🥺',
  'Pretty please?',
  'Last chance! 💔'
];
let noClickCount = 0;

const THEME_STORAGE_KEY = 'confession-profile-theme';

const themes = {
  boy: [
    {
      id: 'boy-classic-blue',
      name: 'Classic Blue',
      icon: '⚓',
      icons: ['💙', '✨', '⚓', '🌊', '⭐'],
      blush: '#dbeaf7',
      lavender: '#b8cce4',
      cream: '#f7fbff',
      rose: '#315d87',
      ink: '#17334d',
      background: 'linear-gradient(160deg, #dbeaf7, #f7fbff 50%, #b8cce4)',
      bodyFont: "'Cormorant Garamond', Georgia, serif",
      headingFont: "'Playfair Display', Georgia, serif",
      letterFont: "'Libre Baskerville', Georgia, serif"
    },
    {
      id: 'boy-forest',
      name: 'Forest Adventure',
      icon: '🌲',
      icons: ['💚', '🌲', '🍃', '✨', '⭐'],
      blush: '#dce9d4',
      lavender: '#aebfa2',
      cream: '#f8f7e9',
      rose: '#557a46',
      ink: '#2e4630',
      background: 'linear-gradient(160deg, #dce9d4, #f8f7e9 50%, #aebfa2)',
      bodyFont: "'Cormorant Garamond', Georgia, serif",
      headingFont: "'Libre Baskerville', Georgia, serif",
      letterFont: "'Dancing Script', cursive"
    },
    {
      id: 'boy-midnight',
      name: 'Midnight',
      icon: '🌙',
      icons: ['💜', '🌙', '✨', '⭐', '🌌'],
      blush: '#bec3dd',
      lavender: '#777fa8',
      cream: '#eef0fa',
      rose: '#4d557c',
      ink: '#262b48',
      background: 'linear-gradient(160deg, #bec3dd, #eef0fa 50%, #777fa8)',
      bodyFont: "'Cormorant Garamond', Georgia, serif",
      headingFont: "'Libre Baskerville', Georgia, serif",
      letterFont: "'Dancing Script', cursive"
    },
    {
      id: 'boy-sunset',
      name: 'Golden Sunset',
      icon: '☀',
      icons: ['🧡', '☀', '✨', '🌅', '⭐'],
      blush: '#f5d4b2',
      lavender: '#d4b2b4',
      cream: '#fff7e8',
      rose: '#a85d35',
      ink: '#553725',
      background: 'linear-gradient(160deg, #f5d4b2, #fff7e8 50%, #d4b2b4)',
      bodyFont: "'Quicksand', Georgia, serif",
      headingFont: "'Playfair Display', Georgia, serif",
      letterFont: "'Libre Baskerville', Georgia, serif"
    }
  ],
  girl: [
    {
      id: 'girl-rose',
      name: 'Blush Rose',
      icon: '🌹',
      icons: ['❤️', '💕', '🌸', '✨', '💖'],
      blush: '#f8d3dc',
      lavender: '#ddd0f0',
      cream: '#fff8ef',
      rose: '#b83b5e',
      ink: '#4a2c3a',
      background: 'linear-gradient(160deg, #f8d3dc, #fff8ef 50%, #ddd0f0)',
      bodyFont: "'Cormorant Garamond', Georgia, serif",
      headingFont: "'Great Vibes', cursive",
      letterFont: "'Dancing Script', cursive"
    },
    {
      id: 'girl-lavender',
      name: 'Lavender Dream',
      icon: '🪻',
      icons: ['💜', '🪻', '✨', '🌸', '💖'],
      blush: '#e6dcf4',
      lavender: '#c3afd9',
      cream: '#fbf8ff',
      rose: '#74539a',
      ink: '#46375b',
      background: 'linear-gradient(160deg, #e6dcf4, #fbf8ff 50%, #c3afd9)',
      bodyFont: "'Quicksand', Georgia, serif",
      headingFont: "'Pacifico', cursive",
      letterFont: "'Dancing Script', cursive"
    },
    {
      id: 'girl-peach',
      name: 'Peach Blossom',
      icon: '🌸',
      icons: ['🧡', '🌸', '✨', '🌺', '💗'],
      blush: '#f7d6c9',
      lavender: '#dcb9c9',
      cream: '#fff8ed',
      rose: '#bd6a74',
      ink: '#65404a',
      background: 'linear-gradient(160deg, #f7d6c9, #fff8ed 50%, #dcb9c9)',
      bodyFont: "'Cormorant Garamond', Georgia, serif",
      headingFont: "'Pacifico', cursive",
      letterFont: "'Dancing Script', cursive"
    },
    {
      id: 'girl-mint',
      name: 'Mint Garden',
      icon: '🌿',
      icons: ['💚', '🌿', '🌼', '✨', '🦋'],
      blush: '#d4eadc',
      lavender: '#b9d3c7',
      cream: '#f8fff9',
      rose: '#5f8a70',
      ink: '#385346',
      background: 'linear-gradient(160deg, #d4eadc, #f8fff9 50%, #b9d3c7)',
      bodyFont: "'Quicksand', Georgia, serif",
      headingFont: "'Playfair Display', Georgia, serif",
      letterFont: "'Dancing Script', cursive"
    }
  ]
};

const defaultTheme = themes.girl[0];
let activeTheme = defaultTheme;
let activeCategory = 'girl';

function findTheme(themeId) {
  return Object.values(themes)
    .flat()
    .find((theme) => theme.id === themeId);
}

function applyTheme(theme) {
  activeTheme = theme;

  document.documentElement.style.setProperty('--blush', theme.blush);
  document.documentElement.style.setProperty('--lavender', theme.lavender);
  document.documentElement.style.setProperty('--cream', theme.cream);
  document.documentElement.style.setProperty('--rose', theme.rose);
  document.documentElement.style.setProperty('--ink', theme.ink);
  document.documentElement.style.setProperty('--page-background', theme.background);
  document.documentElement.style.setProperty('--body-font', theme.bodyFont);
  document.documentElement.style.setProperty('--heading-font', theme.headingFont);
  document.documentElement.style.setProperty('--letter-font', theme.letterFont);

  document.body.dataset.theme = theme.id;
  $('theme-status').textContent = theme.name;
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  } catch {
    // The theme still applies immediately if browser storage is unavailable.
  }
  applyTheme(theme);
}

function renderThemes(category) {
  activeCategory = category;

  document.querySelectorAll('.theme-category').forEach((button) => {
    button.setAttribute(
      'aria-pressed',
      button.dataset.category === category ? 'true' : 'false'
    );
  });

  const grid = $('theme-grid');
  grid.replaceChildren();

  themes[category].forEach((theme) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'theme-option';
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', theme.id === activeTheme.id ? 'true' : 'false');
    option.style.setProperty('--preview', theme.background);
    option.style.setProperty('--preview-ink', theme.ink);
    option.style.setProperty('--preview-accent', theme.rose);
    option.style.setProperty('--preview-font', theme.headingFont);

    const icon = document.createElement('span');
    icon.className = 'theme-option-icon';
    icon.textContent = theme.icon;

    const name = document.createElement('span');
    name.className = 'theme-option-name';
    name.textContent = theme.name;

    option.append(icon, name);

    option.addEventListener('click', () => {
      saveTheme(theme);
      renderThemes(category);
    });

    grid.appendChild(option);
  });
}

document.querySelectorAll('.theme-category').forEach((button) => {
  button.addEventListener('click', () => {
    renderThemes(button.dataset.category);
  });
});

$('no').onclick = () => {
  // Cycle reactions without changing either button's position.
  $('no-reaction').textContent = noReactions[noClickCount % noReactions.length];
  noClickCount++;
};

$('yes').onclick = () => {
  $('yes').disabled = true;
  celebrate();
  setTimeout(reveal, 1200);
};

function celebrate() {
  const icons = activeTheme.icons;

  for (let i = 0; i < 70; i++) {
    const el = document.createElement('span');
    el.className = 'burst';
    el.textContent = icons[i % icons.length];
    el.style.setProperty('--x', (Math.random() - .5) * 100 + 'vw');
    el.style.setProperty('--y', (Math.random() - .6) * 100 + 'vh');
    el.style.setProperty('--r', (Math.random() - .5) * 720 + 'deg');
    el.style.fontSize = 14 + Math.random() * 22 + 'px';

    document.body.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, 2300);
  }
}

/* ===== Letter reveal ===== */
function reveal() {
  const box = $('letter');

  // textContent keeps link content from running as HTML
  const add = (text, cls) => {
    const p = document.createElement('p');
    p.className = 'line ' + cls;
    p.textContent = text;
    box.appendChild(p);
  };

  letterData.text.split('\n').forEach((line) => {
    add(line, '');
  });

  add(letterData.from, 'sign');
  show('reveal');

  setTimeout(() => {
    $('reveal').classList.add('open');
  }, 200);

  // Fade in lines after the scroll has unrolled
  box.querySelectorAll('.line').forEach((paragraph, i) => {
    setTimeout(() => {
      paragraph.classList.add('show');
    }, 3200 + i * 350);
  });
}

/* ===== Background hearts ===== */
setInterval(() => {
  if (document.hidden) {
    return;
  }

  const h = document.createElement('span');
  h.className = 'float';
  h.textContent = Math.random() > .5 ? '♥' : '❀';
  h.style.left = Math.random() * 95 + 'vw';
  h.style.fontSize = 12 + Math.random() * 22 + 'px';
  h.style.animationDuration = 8 + Math.random() * 8 + 's';

  document.body.appendChild(h);

  setTimeout(() => {
    h.remove();
  }, 16000);
}, 700);

/* ===== Router: choose a screen from the URL ===== */
$('fresh').onclick = (event) => {
  event.preventDefault();
  location.hash = '';
};

window.addEventListener('hashchange', () => {
  location.reload();
});

function initializeTheme() {
  let savedThemeId = '';

  try {
    savedThemeId = localStorage.getItem(THEME_STORAGE_KEY) || '';
  } catch {
    savedThemeId = '';
  }

  const savedTheme = findTheme(savedThemeId);
  const initialTheme = savedTheme || defaultTheme;
  activeCategory =
    Object.keys(themes).find((category) =>
      themes[category].some((theme) => theme.id === initialTheme.id)
    ) || 'girl';

  applyTheme(initialTheme);
  renderThemes(activeCategory);
}

(function start() {
  initializeTheme();

  if (!location.hash) {
    return show('creator');
  }

  try {
    letterData = decode(location.hash.split('#letter=')[1]);

    if (
      !['to', 'from', 'q', 'text'].every((key) => {
        return (
          typeof letterData[key] === 'string' &&
          letterData[key]
        );
      })
    ) {
      throw 0;
    }

    $('hello').textContent = 'Dear ' + letterData.to + ',';
    $('ask').textContent = letterData.q;
    show('question');
  } catch {
    show('fallback');
  }
})();
