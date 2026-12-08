// One player moves between the gallery and the two project pages.
(() => {
  const markup = document.querySelector('#story-template').content.cloneNode(true);
  const card = markup.querySelector('.glass-scene');
  const tabs = markup.querySelector('.scene-controls');
  const play = card.querySelector('.scene-play');
  const progress = card.querySelector('.scene-progress');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const choices = [...document.querySelectorAll('[data-sculpture]')];
  // Each frame has a label, its notification, a counter and a reading time.
  const sequences = {
    network: [
      ['Room open', 'Waiting for the first connection.', '0 online', 850],
      ['Member joined', 'Mira joined #general.', '1 online', 1450],
      ['Member joined', 'Noah joined #general.', '2 online', 1550],
      ['Mira → Server', '“Hey Noah, are you connected?”', '2 online', 1200],
      ['Server → Noah', 'Forwarding Mira’s message to Noah.', '2 online', 1000],
      ['New message for Noah · from Mira', '“Hey Noah, are you connected?”', '2 online', 0]
    ],
    shield: [
      ['Incoming · unsupported allegation', '“Other providers fake their results.”', 'Claim 1 of 2', 1850],
      ['Intercepted', 'The accusation has no supporting evidence.', 'Claim 1 of 2', 1550],
      ['Suggested rewrite', '“See how our reporting works.”', 'Claim 1 of 2', 2300],
      ['Incoming · marketing claim', '“Guaranteed to double your sales.”', 'Claim 2 of 2', 1850],
      ['Intercepted', 'The draft promises an outcome it cannot substantiate.', 'Claim 2 of 2', 1700],
      ['Suggested rewrite', '“Explore the sales tools in a demo.”', 'Claim 2 of 2', 0]
    ]
  };
  let route = '', project = '', selection = 'network', mode = 'story';
  let step = 0, remaining = 0, deadline = 0, timer = 0, paused = false, inView = false;
  const steps = () => sequences[project];
  const finished = () => step === steps().length - 1;
  function stopClock() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    remaining = Math.max(0, deadline - performance.now());
  }
  function schedule() {
    stopClock();
    const running = Boolean(project && mode === 'story' && !paused && !reducedMotion.matches && !document.hidden && inView);
    card.dataset.running = String(running);
    if (!running || finished()) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(() => { timer = 0; display(step + 1); }, remaining);
  }
  function updateButton() {
    play.textContent = finished() ? 'Replay' : reducedMotion.matches ? 'Next step' : paused ? 'Resume' : 'Pause';
  }
  function display(index) {
    stopClock();
    step = index;
    const [label, copy, count, duration] = steps()[step];
    card.dataset.step = String(step);
    card.querySelector('.notice-label').textContent = label;
    card.querySelector('.notice-copy').textContent = copy;
    card.querySelector('.scene-count').textContent = count;
    if (project === 'shield') {
      card.querySelector('.shot').dataset.caption = step < 3 ? 'Accusation' : 'Guarantee';
    }
    card.classList.toggle('first-joined', project === 'network' && step >= 1);
    card.classList.toggle('both-joined', project === 'network' && step >= 2);
    for (const [i, bar] of [...progress.children].entries()) bar.classList.toggle('done', i <= step);
    remaining = duration;
    updateButton();
    schedule();
  }
  function start() {
    card.dataset.project = project;
    card.querySelector('.scene-name').textContent = project === 'network' ? 'Room / #general' : 'BrandShield / Review';
    progress.replaceChildren(...steps().map(() => document.createElement('i')));
    paused = false;
    display(0);
  }
  play.addEventListener('click', () => {
    if (finished()) start();
    else if (reducedMotion.matches) display(step + 1);
    else {
      paused = !paused;
      updateButton();
      schedule();
    }
  });
  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-mode]');
    if (!button || mode === button.dataset.mode) return;
    mode = button.dataset.mode;
    document.dispatchEvent(new Event('projectviewchange'));
  });
  for (const button of choices) button.addEventListener('click', () => {
    if (selection === button.dataset.sculpture) return;
    selection = button.dataset.sculpture;
    for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button));
    for (const panel of document.querySelectorAll('article[data-project]')) panel.hidden = panel.dataset.project !== selection;
    document.dispatchEvent(new Event('projectviewchange'));
  });
  // Also set the initial gallery selection when the page opens at a deep link.
  for (const panel of document.querySelectorAll('article[data-project]')) panel.hidden = panel.dataset.project !== selection;
  window.storyScene = page => {
    const mount = document.querySelector('[data-mount="'+page+'"]');
    if (!mount) {
      stopClock(); project = ''; route = page; return true;
    }
    const changed = route !== page;
    if (changed) {
      mode = 'story'; route = page; inView = false;
      observer.unobserve(card);
      mount.append(tabs, card);
      observer.observe(card);
    }
    const next = page === 'work' ? selection : page === 'brandshield' ? 'shield' : 'network';
    const restart = changed || next !== project;
    project = next;
    card.hidden = mode !== 'story';
    mount.nextElementSibling.hidden = mode !== 'model';
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode));
    if (restart) start();
    else schedule();
    return mode === 'model';
  };
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => { if (project) { updateButton(); schedule(); } });
})();
