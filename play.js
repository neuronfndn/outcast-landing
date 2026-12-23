// Easter egg: the pictures of Outcast can be played with. Nothing is sent or saved.
const demo = name => document.querySelector(`[data-demo="${name}"]`);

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
    const set = (tag, kind, text) => { tag.className = `tag ${kind}`; tag.textContent = text; };
    const wait = ms => new Promise(done => setTimeout(done, ms));
    let step = 'ready'; // ready, confirm, merging, merged

    const show = (next, label, text) => {
        step = next;
        button.textContent = label;
        note.textContent = text;
        cancel.hidden = next !== 'confirm';
        button.setAttribute('aria-disabled', next === 'merging');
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
    const replies = {
        help: 'cast  outcast status  outcast push  ls  whoami  star  clear',
        cast: '# This one is pretend. Nothing is running.',
        'outcast status': 'Signed in to cast.example.com (pretend).',
        'outcast push': 'Pushed, and opened a push request. In spirit.',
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
            return;
        }
        const reply = !command ? '' : Object.hasOwn(replies, command) ? replies[command] : `${command}: not found. Try help.`;
        out.append(`$ ${command}\n${reply && reply + '\n'}`);
        log.scrollTop = log.scrollHeight;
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
    const answer = (heading, body) => {
        title.textContent = heading;
        text.textContent = body;
        actions.hidden = true;
        again.hidden = false;
        again.focus({ preventScroll: true });
    };

    refuse.addEventListener('click', () => answer('Refused', 'ember-laptop stays outside. Nothing was shared.'));
    accept.addEventListener('click', () => answer('Signed in', 'Git just works on ember-laptop now. Sign it out whenever you like.'));
    again.addEventListener('click', () => {
        [title.textContent, text.innerHTML] = asked;
        actions.hidden = false;
        again.hidden = true;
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
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const [, second, third] = list.children;
            const step = third.offsetTop - second.offsetTop;
            for (const older of [...list.children].slice(1)) {
                older.animate([{ translate: `0 ${-step}px` }, { translate: '0 0' }], { duration: 500, easing: 'cubic-bezier(.2, .8, .2, 1)' });
            }
        }
        if (news.length) setTimeout(arrive, 2800);
    };
    setTimeout(arrive, 1500);
}
