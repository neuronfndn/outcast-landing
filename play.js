// Easter egg: the pictures of Outcast can be played with. Nothing is sent or saved.
const demo = name => document.querySelector(`[data-demo="${name}"]`);

// Movement, all of it skipped for people who ask for less of it.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2, .8, .2, 1)';
const animate = (element, frames, options) => still.matches ? null : element.animate(frames, { duration: 500, easing: ease, fill: 'backwards', ...options });
const enter = (element, delay = 0) => animate(element, [{ opacity: 0, translate: '0 18px', offset: 0 }], { delay });
const pop = element => animate(element, [{ scale: .6, offset: 0 }, { scale: 1.15, offset: .6 }]);
// Change what is in a box, and let its height glide to the new size.
const morph = (box, change) => {
    const before = box.offsetHeight;
    change();
    const after = box.offsetHeight;
    if (before !== after) animate(box, [{ height: `${before}px`, overflow: 'hidden' }, { height: `${after}px`, overflow: 'hidden' }]);
};

// Merge, confirm, then watch the stack land one by one from the bottom up.
{
    const root = demo('stack');
    const list = root.querySelector('.stack');
    const state = root.querySelector('[data-state]');
    const note = root.querySelector('.caption');
    const button = root.querySelector('.btn-green');
    const cancel = root.querySelector('[data-cancel]');
    const start = list.innerHTML;
    const first = note.textContent;
    const panel = root.closest('.window');
    const set = (tag, kind, text) => { tag.className = `tag ${kind}`; tag.textContent = text; pop(tag); };
    const wait = ms => new Promise(done => setTimeout(done, ms));
    let step = 'ready'; // ready, confirm, merging, merged

    const show = (next, label, text) => {
        step = next;
        morph(panel, () => {
            button.textContent = label;
            note.textContent = text;
            cancel.hidden = next !== 'confirm';
        });
        button.setAttribute('aria-disabled', next === 'merging');
        enter(note);
        if (!cancel.hidden) enter(cancel);
    };

    const merge = async () => {
        // The list shows the top first, so the bottom is last.
        const open = [...list.querySelectorAll('li:not(.is-merged)')].reverse();
        show('merging', 'Merging…', `Merging ${open.length} push requests…`);
        for (const row of open) {
            row.className = 'is-merging';
            set(row.lastElementChild, 'is-merging', 'Merging');
        }
        for (const row of open) {
            await wait(900);
            row.className = 'is-merged';
            set(row.lastElementChild, 'is-merged', 'Merged');
        }
        set(state, 'is-merged', 'Merged');
        show('merged', 'Again', `All ${list.children.length} merged. Lovely.`);
    };

    button.addEventListener('click', () => {
        if (step === 'ready') show('confirm', 'Confirm merge', 'Merge every open push request in this stack?');
        else if (step === 'confirm') merge();
        else if (step === 'merged') {
            list.innerHTML = start;
            [...list.children].forEach((row, i) => enter(row, i * 60));
            set(state, 'is-open', 'Open');
            show('ready', 'Merge', first);
        }
    });
    cancel.addEventListener('click', () => {
        show('ready', 'Merge', first);
        button.focus({ preventScroll: true });
    });
}

// The Neuron star, ordered-dithered into characters.
const star = `
                    ...
                   ..: .
                  ..-+:.. .
                 ...+*:. .
            . ....:=##*.:.... .
           . . ..:+%#%##::.... .
      . . ....::+#@%@%@%%*=.:.... .
   . . ....:-+#%%@@@@@@@%@%%+=::.... . .
:.:----=**##%%%%@@@@@@@@@@@%%%%##**-=--::..
     . ....:-+#%%@@@@@@@@@%%*=:..... .
      . . ....::+#@%@%@%%*=.:.... .
           . .....+%#%##:... . .
            . ....:=##*.:.... .
                 . .+*:...
                  ..-+:.. .
                   ..: .
                    ...`.slice(1);

// A pretend terminal.
{
    const root = demo('terminal');
    const log = root.querySelector('pre');
    const out = log.querySelector('code');
    const input = root.querySelector('input');
    // Worded like the real programs, though nothing runs here.
    const usage = `Usage: outcast <command>
  login <address>   sign this machine in to a Cast
  logout [address]  sign it out again
  status            show where you are signed in
  push              push and open a push request
  outport           take everything with you
  skill             teach coding agents Outcast
  version           show which version this is`;
    const replies = {
        help: 'Try: outcast, outcast login cast.example.com, outcast status, outcast push, cast setup, ls, whoami, star, clear',
        outcast: usage,
        'outcast help': usage,
        'outcast login cast.example.com': 'Continue in your browser.\nSigned in to cast.example.com as ember. Git can use your repos there now.',
        'outcast status': 'cast.example.com: signed in as ember on “ember-laptop”, read and push',
        'outcast push': 'Pushed, and opened a push request. (Pretend.)',
        'cast setup': '★ Let’s set up your Cast.\n# Pretend: nothing is being set up.',
        ls: 'data/  dreams/  dotfiles/',
        whoami: 'an outcast, and welcome',
    };

    root.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
    root.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const command = input.value.trim();
        input.value = '';
        if (command === 'clear') { out.textContent = ''; return; }
        if (command === 'star') {
            const art = document.createElement('span');
            art.className = 'neuron';
            art.setAttribute('role', 'img');
            art.setAttribute('aria-label', 'The Neuron star');
            art.textContent = star;
            out.append('$ star\n', art);
            log.scrollTop = log.scrollHeight;
            // Drawn a row at a time.
            animate(art, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: `steps(${star.split('\n').length})` });
            return;
        }
        const reply = !command ? '' : Object.hasOwn(replies, command) ? replies[command] : `${command}: not found. Try help.`;
        const entry = Object.assign(document.createElement('span'), { className: 'entry', textContent: `$ ${command}\n${reply && reply + '\n'}` });
        out.append(entry);
        log.scrollTop = log.scrollHeight;
        enter(entry);
    });
}

// Let the machine in, or not.
{
    const root = demo('machine');
    const title = root.querySelector('h3');
    const text = root.querySelector('[data-text]');
    const actions = root.querySelector('.dialog-actions');
    const again = root.querySelector('[data-again]');
    const [refuse, accept] = actions.children;
    const asked = [title.textContent, text.innerHTML];
    const swap = change => {
        morph(root, change);
        [...root.children].filter(child => !child.hidden).forEach((child, i) => enter(child, i * 60));
    };
    const answer = (heading, body) => {
        swap(() => {
            title.textContent = heading;
            text.textContent = body;
            actions.hidden = true;
            again.hidden = false;
        });
        again.focus({ preventScroll: true });
    };

    refuse.addEventListener('click', () => answer('Refused', 'ember-laptop stays outside. Nothing was shared.'));
    accept.addEventListener('click', () => answer('Signed in', 'Git just works on ember-laptop now. Sign it out whenever you like.'));
    again.addEventListener('click', () => {
        swap(() => {
            [title.textContent, text.innerHTML] = asked;
            actions.hidden = false;
            again.hidden = true;
        });
        accept.focus({ preventScroll: true });
    });
}

// A few things happen on the Cast after the page opens, then it goes quiet again.
{
    const list = document.querySelector('.activity');
    const news = [
        ['sam', 'opened', '#25'],
        ['ember', 'merged', '#24'],
        ['robin', 'pushed to', 'outcast'],
        ['juniper', 'approved', '#25'],
        ['ember', 'vouched for', 'robin'],
    ];
    const bold = text => Object.assign(document.createElement('b'), { textContent: text });

    const arrive = () => {
        const [who, did, what] = news.shift();
        for (const time of list.querySelectorAll('time')) {
            if (time.textContent === 'now') time.textContent = '1m ago';
        }
        const card = list.firstElementChild.cloneNode(true);
        card.className = 'is-new';
        card.querySelector('i').textContent = who[0];
        card.querySelector('span').replaceChildren(bold(who), ` ${did} `, bold(what));
        card.querySelector('time').textContent = 'now';
        list.prepend(card);
        list.lastElementChild.remove();
        // The older cards slide down to make room instead of jumping.
        if (!still.matches) {
            const [, second, third] = list.children;
            const step = third.offsetTop - second.offsetTop;
            for (const older of [...list.children].slice(1)) {
                older.animate([{ translate: `0 ${-step}px` }, { translate: '0 0' }], { duration: 500, easing: ease });
            }
        }
        if (news.length) setTimeout(arrive, 2800);
    };
    setTimeout(arrive, 1500);
}

// The hero cards deal themselves in, and everything further down rises as you reach it.
[...document.querySelector('.activity').children].forEach((card, i) => enter(card, i * 90));

if (!still.matches) {
    const waiting = new Map();
    const watcher = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach(({ target }, i) => {
            const animation = waiting.get(target);
            animation.effect.updateTiming({ delay: i * 110 });
            animation.play();
            watcher.unobserve(target);
        });
    }, { rootMargin: '0px 0px -8% 0px' });
    const rising = '.statement, .copy, .scene, .more h2, .grid li, .source > *, .install > h2, .install > p, .ways .panel, .faq h2, .faq details, .come .btn, .cards li';
    for (const element of document.querySelectorAll(rising)) {
        const animation = element.animate([{ opacity: 0, translate: '0 56px', scale: .96, offset: 0 }], { duration: 900, easing: ease, fill: 'backwards' });
        animation.pause();
        waiting.set(element, animation);
        watcher.observe(element);
    }
}

// Answers slide open and shut. Done here because not every browser can do it in CSS.
for (const details of document.querySelectorAll('.faq details')) {
    const summary = details.querySelector('summary');
    let sliding;
    summary.addEventListener('click', event => {
        if (still.matches) return;
        event.preventDefault();
        const opening = !details.open || details.classList.contains('is-closing');
        const from = details.offsetHeight;
        sliding?.cancel();
        details.open = true;
        details.classList.toggle('is-closing', !opening);
        const to = opening ? details.offsetHeight : summary.offsetHeight + details.offsetHeight - details.clientHeight;
        sliding = animate(details, [{ height: `${from}px`, overflow: 'hidden' }, { height: `${to}px`, overflow: 'hidden' }], { duration: 450 });
        sliding.onfinish = () => {
            details.open = opening;
            details.classList.remove('is-closing');
        };
    });
}
