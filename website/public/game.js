// The round people can try on the home page, and the last word of the headline.
{
  const PEOPLE = {
    hanna: {
      name: 'Hanna', word: 'girlfriend?', look: 'pink',
      asks: [
        ['Which flowers should you surprise Hanna with?', 'flowers', { peony: 'Peony', tulip: 'Tulip', sunflower: 'Sunflower', rose: 'Red rose' }, 'sunflower'],
        ['What’s Hanna’s ideal Friday night date?', 'datenight', { candlelit: 'Candlelit dinner', stargazing: 'Stargazing', arcade: 'Arcade', pottery: 'Pottery class' }, 'arcade'],
        ['What’s Hanna’s usual coffee order?', 'coffee', { icedlatte: 'Iced latte', matchalatte: 'Iced matcha latte', espresso: 'Espresso', frappe: 'Blended frappe' }, 'matchalatte'],
      ],
    },
    jake: {
      name: 'Jake', word: 'boyfriend?', look: 'blue',
      asks: [
        ['Which dog would Jake adopt today?', 'dogs', { husky: 'Husky', golden: 'Golden retriever', germanshep: 'German shepherd', doberman: 'Doberman' }, 'golden'],
        ['What’s Jake’s late night order?', 'fastfood', { burger: 'Cheeseburger', wings: 'Hot wings', pizza: 'Pizza slice', ramen: 'Ramen' }, 'ramen'],
        ['Where would Jake fly today for free?', 'travel', { tokyo: 'Tokyo', alps: 'Swiss Alps', bora: 'Bora Bora', vegas: 'Las Vegas' }, 'tokyo'],
      ],
    },
    maya: {
      name: 'Maya', word: 'best friend?', look: 'orange',
      asks: [
        ['Which wild animal would Maya keep as a pet?', 'wildpets', { capybara: 'Capybara', raccoon: 'Raccoon', redpanda: 'Red panda', otter: 'Otter' }, 'raccoon'],
        ['What does Maya’s Sunday actually look like?', 'sunday', { sleepin: 'Sleep in', brunch: 'Brunch with friends', thrift: 'Thrift shopping', hike: 'Hike' }, 'sleepin'],
        ['What’s Maya’s birthday dessert?', 'desserts', { donut: 'Donut', churros: 'Churros', sundae: 'Ice cream sundae', macarons: 'Macarons' }, 'churros'],
      ],
    },
  };
  // What the result says for 0, 1, 2 and 3 right.
  const VERDICTS = ['In your defense, you two just met.', 'One out of three. Maybe ask more questions.', 'Not bad for someone who just met them.', 'Are you sure you two haven’t met?'];
  const COLORS = { orange: '#ff5400', blue: '#a7d8f0', pink: '#ffb3c1' };

  const game = document.getElementById('game');
  const word = document.getElementById('word');
  const buttons = [...document.querySelectorAll('.who button')];
  let who = 'hanna';
  let at = 0;
  let right = 0;

  const add = (parent, tag, className = '', text = '') => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return parent.appendChild(node);
  };
  const photo = (parent, src, alt) => {
    const img = add(parent, 'img');
    Object.assign(img, { src: `img/${src}.webp`, alt, width: 480, height: 644 });
    return img;
  };

  function heading(title) {
    const top = add(game, 'div', 'question');
    photo(top, who, '').className = 'face';
    const h = add(top, 'h2', '', title);
    h.tabIndex = -1;
    return h;
  }

  function ask(focus) {
    const { name, asks } = PEOPLE[who];
    const [title, deck, options, pick] = asks[at];
    game.replaceChildren();
    const h = heading(title);
    const grid = add(game, 'div', 'grid');
    const bar = add(game, 'div', 'bar');
    const said = add(bar, 'p', '', `Question ${at + 1} of ${asks.length}. Tap your guess.`);
    said.setAttribute('role', 'status');
    for (const [key, label] of Object.entries(options)) {
      const b = add(grid, 'button');
      b.type = 'button';
      photo(b, `${deck}-${key}`, '');
      add(b, 'span', '', label);
      b.onclick = () => {
        const ok = key === pick;
        if (ok) right++;
        for (const other of grid.children) other.disabled = true;
        b.classList.add('mine');
        [...grid.children][Object.keys(options).indexOf(pick)].classList.add('pick');
        grid.classList.add('shown');
        said.textContent = ok ? `Right! ${name} picked ${options[pick]}.` : `Nope. ${name} picked ${options[pick]}.`;
        const next = add(bar, 'button', 'next', at + 1 < asks.length ? 'Next question' : 'See your result');
        next.type = 'button';
        next.onclick = () => (++at < asks.length ? ask(true) : result());
        next.focus({ preventScroll: true });
      };
    }
    // The next photos load while this question is on screen.
    const soon = asks[at + 1];
    if (soon) for (const key of Object.keys(soon[2])) new Image().src = `img/${soon[1]}-${key}.webp`;
    if (focus) h.focus({ preventScroll: true });
  }

  function result() {
    const { name, asks } = PEOPLE[who];
    const percent = Math.round((100 * right) / asks.length);
    game.replaceChildren();
    const h = heading(`You know ${name} ${percent}%`);
    const card = add(game, 'div', 'score');
    add(card, 'b', '', `${percent}%`);
    add(card, 'i').style.setProperty('--v', `${percent}%`);
    add(card, 'p', '', VERDICTS[right]);
    add(card, 'p', '', 'Now try it with someone you actually know. Coming soon to iPhone.');
    const bar = add(game, 'div', 'bar');
    const again = add(bar, 'button', 'next', 'Play again');
    again.type = 'button';
    again.onclick = () => start(who, true);
    h.focus({ preventScroll: true });
  }

  function start(person, focus) {
    who = person;
    at = right = 0;
    ask(focus);
  }

  // Like the app's home screen, the last word keeps changing. It goes around once, or until someone chooses.
  const words = ['roommate?', 'mom?', 'crush?', 'best friend?', 'boyfriend?', 'girlfriend?'];
  let timer = 0;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(() => {
      word.textContent = words.shift();
      word.classList.remove('in');
      void word.offsetWidth; // Starts the animation again.
      word.classList.add('in');
      if (!words.length) clearInterval(timer);
    }, 1700);
  }

  for (const b of buttons) {
    b.onclick = () => {
      clearInterval(timer);
      const { word: last, look } = PEOPLE[b.dataset.who];
      word.textContent = last;
      document.documentElement.dataset.look = look;
      document.querySelector('meta[name=theme-color]').content = COLORS[look];
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === b));
      start(b.dataset.who);
    };
    b.setAttribute('aria-pressed', 'false');
  }
  start('hanna');
}
