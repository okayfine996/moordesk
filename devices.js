// The devices on the page, drawn after the app: colors, keys, tabs and labels are the ones in Moordesk/SessionUI.
const icon = {
  mouse: '<path d="M6 3l12 9-6 1.200-3 6z"/>',
  keyboard: '<rect x="2" y="6" width="20" height="13" rx="3"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 15h8"/>',
  shortcuts: '<path d="M9 9h6v6H9zM9 9V6a3 3 0 1 0-3 3zM15 9h3a3 3 0 1 0-3-3zM15 15v3a3 3 0 1 0 3-3zM9 15H6a3 3 0 1 0 3 3z"/>',
  more: '<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="2.600"/><circle cx="9" cy="17" r="2.600"/>',
  power: '<path d="M12 3v9M6.500 7a8 8 0 1 0 11 0"/>',
  display: '<rect x="2" y="4" width="20" height="13" rx="2.500"/><path d="M8 21h8"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
}
const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icon[name]}</svg>`
const tabNames = { mouse: ['Mouse', '鼠标'], keyboard: ['Keyboard', '键盘'], shortcuts: ['Shortcuts', '快捷键'], more: ['More', '更多'] }

const deskHTML = (t, os = 'mac') => `<div class="desk" data-os="${os}">
<i class="menu"><b>${t('Notes', '备忘录')}</b><span>${t('File', '文件')}</span><span>${t('Edit', '编辑')}</span><span>${t('View', '显示')}</span><span>9:41</span></i>
<i class="win code"><span class="bar"><u></u><u></u><u></u><b>tide.py</b></span><pre><s>def</s> <em>next_tide</em>(port, now):
    table = load(port)
    <s>for</s> tide <s>in</s> table:
        <s>if</s> tide.time > now:
            <s>return</s> tide

print(<em>next_tide</em>("harbor", now()))</pre></i>
<i class="win text"><span class="bar"><u></u><u></u><u></u><b>${t('Notes', '备忘录')}</b></span><h5>${t('Before Friday', '周五之前')}</h5><p class="caret">${t('Send the drawings\nBook the 9:20 ferry\n', '把图纸发出去\n订 9:20 的船票\n')}</p></i>
<i class="dock">${['#2f7fd0', '#f4eedf', '#17232b', '#ffb23e', '#5fae8b', '#d9644f', '#7a6bb8'].map(c => `<u style="background:${c}"></u>`).join('')}</i>
<i class="arrow"><svg viewBox="0 0 12 18"><path d="M1 1v13l3.200-3 2.300 5.500 2.300-1L6.500 10H11z" fill="#111" stroke="#fff"/></svg></i></div>`

// The key positions of a MacBook, as in DeckKey.laptopRows: [label, units, what it types]
const keyRows = (() => {
  const chars = s => [...s].map(c => [c, 1, c])
  return [
    [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 13 / 12])],
    [...chars('`1234567890-='), ['⌫', 1.5, 'back']],
    [['⇥', 1.5], ...chars('qwertyuiop[]\\')],
    [['⇪', 1.75], ...chars("asdfghjkl;'"), ['↩', 1.75, '\n']],
    [['⇧', 2.25], ...chars('zxcvbnm,./'), ['⇧', 2.25]],
    [['fn', 1], ['⌃', 1], ['⌥', 1], ['⌘', 1.25], ['', 5, ' '], ['⌘', 1.25], ['⌥', 1], ['◂', 1], ['▴▾', 1], ['▸', 1]],
  ]
})()
const escapeText = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const keysHTML = () => `<div class="keys" aria-hidden="true">${keyRows.map(row => `<div>${row.map(([label, units, types]) =>
  `<button type="button" tabindex="-1" style="--u:${units}" data-k="${types ? escapeText(types) : 'mod'}"><span>${/^[a-z]$/.test(label) ? label.toUpperCase() : escapeText(label)}</span></button>`).join('')}</div>`).join('')}</div>`

const deckHTML = t => `<div class="deck"><div class="title"><span class="ic">${svg('display')}</span><span>${t('On the external display', '画面在外接显示器上')}</span>${
  ['keyboard', 'shortcuts', 'more'].map(n => `<span class="ic">${svg(n)}</span>`).join('')}<span class="ic end">${svg('power')}</span></div>${keysHTML()}<div class="pad"></div></div>`

const homeHTML = t => `<div class="scr home"><h4>${t('My Computers', '我的电脑')}</h4>
<div class="tile"><div class="shot">${deskHTML(t)}</div><div class="n"><span><b>Mac mini</b><small>${t('Connected 12 min. ago', '12分钟前连接过')}</small></span><em>● ${t('Online', '在线')}</em></div>
<div class="b"><u><span>${t('Control', '控制')}</span></u><u><span>${t('Watch Only', '只看')}</span></u></div></div>
<div class="tile s"><div class="shot">${deskHTML(t, 'pc')}</div><span><b>${t('Studio PC', '工作室 PC')}</b><em>● ${t('Online', '在线')}</em></span></div></div>`

const sessionHTML = t => `<div class="scr sess"><div class="h"><b>Mac mini</b><span>${t('Leave', '断开')}</span></div><div class="shot">${deskHTML(t)}</div>
<div class="m"><div><b>${t('Slide to move the pointer', '滑动移动鼠标')}</b><small>${t('Tap to click, tap with two fingers to right-click', '点一下是单击，双指点一下是右键')}</small></div><div></div></div>
<div class="b">${[t('Left Button', '左键'), t('Drag', '拖动'), t('Right Button', '右键')].map(n => `<u><span>${n}</span></u>`).join('')}</div>
<div class="tabs">${Object.entries(tabNames).map(([n, names]) => `<span>${svg(n)}<small>${t(...names)}</small></span>`).join('')}</div></div>`

// Types a pressed key into the note on the given desktop.
function typeInto(deck, desk) {
  deck.addEventListener('click', event => {
    const key = event.target.closest('[data-k]')
    const note = desk.querySelector('.text p')
    if (!key || !note || key.dataset.k === 'mod') return
    const k = key.dataset.k
    note.textContent = k === 'back' ? [...note.textContent].slice(0, -1).join('') : (note.textContent + k).slice(-90)
  })
}
