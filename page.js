{
  // Paste the public address of a build here and its button appears.
  const builds = [
    { name: ['iPhone and iPad', 'iPhone 和 iPad'], needs: ['iOS or iPadOS 15 or later', 'iOS / iPadOS 15 或更高版本'],
      state: ['In internal testing on TestFlight. The public link will be here.', '正在 TestFlight 内部测试，公开链接会放在这里。'], button: ['Join on TestFlight', '加入 TestFlight'], url: '' },
    { name: ['Mac', 'Mac'], needs: ['macOS 14 or later', 'macOS 14 或更高版本'], state: ['Not released yet', '尚未发布'], button: ['Download', '下载'], url: '' },
    { name: ['Windows', 'Windows'], needs: ['Windows 10 version 2004 or later', 'Windows 10 2004 或更高版本'], state: ['Not released yet', '尚未发布'], button: ['Download', '下载'], url: '' },
    { name: ['Android', 'Android'], needs: ['Android 7 or later', 'Android 7 或更高版本'], state: ['Not released yet', '尚未发布'], button: ['Download', '下载'], url: '' },
  ]
  const yes = ['Yes', '支持'], no = ['No', '不支持'], high = ['With High Performance', '高性能模式下支持']
  const table = [
    [['Matches your screen’s resolution', '分辨率匹配你的屏幕'], high, yes],
    [['Copy on one side, paste on the other', '一边拷贝，另一边粘贴'], yes, yes],
    [['The computer’s sound', '播放电脑声音'], high, yes],
    [['HDR', 'HDR 画面'], high, no],
    [['Send and receive files', '收发文件'], yes, no],
    [['Trackpad gestures, such as Mission Control', '触控板手势，如调度中心'], yes, no],
    [['Watch Only', '只看模式'], yes, no],
  ]

  const $ = id => document.getElementById(id)
  const root = document.documentElement
  let stored = null
  try { stored = localStorage.getItem('lang') } catch {}
  let zh = stored ? stored === 'zh' : /^zh/i.test(navigator.language)
  const t = (en, cn) => zh ? cn : en
  const texts = [...document.querySelectorAll('[data-zh]')].map(el => [el, el.innerHTML, el.dataset.zh])

  const shots = [...document.querySelectorAll('[data-shot]')]
  const alts = [...document.querySelectorAll('[data-alt-zh]')].map(img => [img, img.alt])
  const labels = [...document.querySelectorAll('[data-label-zh]')].map(el => [el, el.getAttribute('aria-label')])

  // The demo of the floating controls
  const demo = { os: 'mac', open: true, tab: 'shortcuts', at: null, fx: '', meter: false, watch: false, off: false }
  const stage = $('stage')
  const effects = {
    mac: [['all', 'All Windows', '所有窗口', '⌃ ↑'], ['show', 'Show Desktop', '显示桌面', 'F11'], ['full', 'Full Screen', '全屏显示', '⌃ ⌘ F'], ['min', 'Minimize', '最小化', '⌘ M']],
    pc: [['all', 'All Windows', '所有窗口', 'Win Tab'], ['show', 'Show Desktop', '显示桌面', 'Win D'], ['full', 'Full Screen', '全屏显示', 'Win ↑'], ['snap', 'Snap Left', '靠左半屏', 'Win ←']],
  }

  // Same rules as FloatingControlsLayout: the strip opens to the right, or to the left where the right has no room.
  function places() {
    const w = stage.clientWidth, h = stage.clientHeight, m = 10
    const tab = Math.min(88, Math.max(44, (w - 2 * m - 132) / 4)), strip = 132 + tab * 4
    // The strip stays above the keyboard while that is up.
    const usable = h - (demo.open && demo.tab === 'keyboard' && !demo.watch ? $('demoKeys').firstElementChild.offsetHeight : 0)
    const clamp = p => ({ x: Math.min(Math.max(p.x, m + 30), w - m - 30), y: Math.min(Math.max(p.y, m + 30), usable - m - 30) })
    const at = clamp(demo.at ? { x: demo.at.x * w, y: demo.at.y * h } : { x: (w - strip) / 2 + 30, y: 0 })
    const right = at.x - 30 + strip <= w - m || at.x + 30 - strip < m
    const x = Math.max(m, right ? Math.min(at.x - 30, w - m - strip) : at.x + 30 - strip)
    return { w, h, m, tab, strip, at, right, x, clamp }
  }

  function drawBar() {
    $('demoKeys').hidden = !(demo.open && !demo.off && demo.tab === 'keyboard' && !demo.watch)
    const p = places(), open = demo.open && !demo.off
    const knobX = open ? (p.right ? p.x + 30 : p.x + p.strip - 30) : p.at.x
    const gap = '<span style="width:60px;flex:none"></span>'
    const end = `<button class="end" data-do="end" style="width:52px" aria-label="${t('Disconnect', '断开连接')}">${svg('power')}</button>`
    const tabs = Object.entries(tabNames).map(([n, names]) => `<button data-tab="${n}" aria-pressed="${demo.tab === n}" style="width:${p.tab}px">${svg(n)}${t(...names)}</button>`).join('')
    let html = ''
    if (demo.meter && !demo.off) html += `<div class="meter">${[[demo.os === 'mac' ? 'Apple VNC' : 'RDP', '60 fps'], ['Latency', '24 ms'], [demo.os === 'mac' ? '  Mac' : '  PC', '9 ms'], ['  Network', '6 ms'], ['  This iPad', '9 ms']].map(r => `<span>${r[0].replace(/^ +/, '&nbsp;&nbsp;')}</span><span>${r[1]}</span>`).join('')}</div>`
    if (open && (demo.tab === 'shortcuts' || demo.tab === 'more')) {
      const width = Math.min(340, p.w - 2 * p.m), below = p.at.y < p.h / 2
      const left = Math.min(Math.max(p.x + p.strip / 2 - width / 2, p.m), p.w - p.m - width)
      const items = demo.tab === 'shortcuts'
        ? effects[demo.os].map(([fx, en, cn, keys]) => `<button data-fx="${fx}" aria-pressed="${demo.fx === fx}">${t(en, cn)}<small>${keys}</small></button>`)
        : [...(demo.os === 'mac' ? [['watch', t('Watch Only', '只看')]] : []), ['meter', t('Debug Panel', '调试面板')]].map(([k, name]) => `<button data-do="${k}" aria-pressed="${demo[k]}">${name}<small>${demo[k] ? t('On', '打开') : t('Off', '关闭')}</small></button>`)
      html += `<div class="panel" style="width:${width}px;left:${left}px;${below ? `top:${p.at.y + 40}px` : `bottom:${p.h - p.at.y + 40}px`}">${items.join('')}</div>`
    }
    html += open
      ? `<div class="glass strip" style="left:${p.x}px;top:${p.at.y - 30}px;width:${p.strip}px">${p.right ? gap + tabs + end : end + tabs + gap}</div>`
      : `<div class="glass" style="left:${knobX - 26}px;top:${p.at.y - 26}px;width:52px;height:52px"></div>`
    if (demo.off) html += `<div class="left"><b>${t('Not Connected', '未连接')}</b><button class="main" data-do="on">${t('Connect', '连接')}</button></div>`
    else html += `<button class="knob" id="knob" style="left:${knobX - 26}px;top:${p.at.y - 26}px" aria-expanded="${open}" aria-label="${open ? t('Hide Controls', '收起控制栏') : t('Show Controls', '显示控制栏')}">${svg(open === p.right ? 'left' : 'right')}</button>`
    const focused = document.activeElement
    const keep = $('bar').contains(focused) && focused.id !== 'knob' ? Object.entries(focused.dataset)[0] : focused?.id === 'knob' ? 'knob' : null
    $('bar').innerHTML = html
    if (keep) (keep === 'knob' ? $('knob') : $('bar').querySelector(`[data-${keep[0]}="${keep[1]}"]`))?.focus({ preventScroll: true })
    $('demoDesk').firstElementChild.dataset.fx = demo.fx
  }

  $('bar').addEventListener('click', event => {
    const b = event.target.closest('button')
    if (!b) return
    if (b.id === 'knob') { if (dragged) return; demo.open = !demo.open; if (!demo.open) demo.tab = 'mouse' }
    else if (b.dataset.tab) demo.tab = demo.tab === b.dataset.tab ? 'mouse' : b.dataset.tab
    else if (b.dataset.fx) { if (!demo.watch) demo.fx = demo.fx === b.dataset.fx ? '' : b.dataset.fx }
    else if (b.dataset.do === 'end') demo.off = true
    else if (b.dataset.do === 'on') { demo.off = false; demo.open = true; demo.tab = 'mouse' }
    else demo[b.dataset.do] = !demo[b.dataset.do]
    drawBar()
  })

  // Dragging: the bar folds while it is carried and opens again where it is dropped.
  let dragged = false, grab = null
  stage.addEventListener('pointerdown', event => {
    if (!event.target.closest('#knob')) return
    const k = $('knob')
    grab = { px: event.clientX, py: event.clientY, x: k.offsetLeft + 26, y: k.offsetTop + 26, open: demo.open, moving: false }
    dragged = false
  })
  addEventListener('pointermove', event => {
    if (grab) {
      const dx = event.clientX - grab.px, dy = event.clientY - grab.py
      if (!grab.moving && Math.hypot(dx, dy) < 8) return
      const p = places(), next = p.clamp({ x: grab.x + dx, y: grab.y + dy })
      demo.at = { x: next.x / p.w, y: next.y / p.h }
      if (!grab.moving) { grab.moving = dragged = true; demo.open = false; drawBar() }
      const at = `left:${next.x - 26}px;top:${next.y - 26}px`
      $('knob').style.cssText = at
      $('bar').querySelector('.glass').style.cssText = at + ';width:52px;height:52px'
    } else if (!demo.watch && !demo.off && event.target instanceof Element && event.target.closest('#demoDesk')) {
      const desk = $('demoDesk').getBoundingClientRect(), arrow = $('demoDesk').querySelector('.arrow')
      arrow.style.left = (event.clientX - desk.left) / desk.width * 100 + '%'
      arrow.style.top = (event.clientY - desk.top) / desk.height * 100 + '%'
    }
  })
  const drop = () => {
    if (grab?.moving) { demo.open = grab.open; drawBar(); setTimeout(() => { dragged = false }) }
    grab = null
  }
  addEventListener('pointerup', drop)
  addEventListener('pointercancel', drop)
  stage.addEventListener('keydown', event => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key]
    if (event.target.id !== 'knob' || !step) return
    event.preventDefault()
    const p = places(), k = $('knob'), next = p.clamp({ x: k.offsetLeft + 26 + step[0], y: k.offsetTop + 26 + step[1] })
    demo.at = { x: next.x / p.w, y: next.y / p.h }
    drawBar()
  })

  function drawDemo() {
    $('demoDesk').innerHTML = deskHTML(t, demo.os)
    document.querySelectorAll('[data-os][aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.os === demo.os))
    drawBar()
  }
  document.querySelectorAll('.seg [data-os]').forEach(b => b.addEventListener('click', () => {
    Object.assign(demo, { os: b.dataset.os, fx: '', watch: false, off: false })
    drawDemo()
  }))

  function draw() {
    root.lang = zh ? 'zh-Hans' : 'en'
    for (const [el, en, cn] of texts) el.innerHTML = zh ? cn : en
    $('lang').textContent = zh ? 'English' : '中文'
    $('lang').lang = zh ? 'en' : 'zh-Hans'
    $('heroDesk').innerHTML = deskHTML(t)
    $('heroDeck').innerHTML = deckHTML(t)
    $('demoKeys').innerHTML = `<div class="deck">${keysHTML()}</div>`
    for (const img of shots) img.src = `img/${img.dataset.shot}-${zh ? 'zh' : 'en'}.webp`
    for (const [img, en] of alts) img.alt = zh ? img.dataset.altZh : en
    for (const [el, en] of labels) el.setAttribute('aria-label', zh ? el.dataset.labelZh : en)
    $('table').innerHTML = table.map(([name, ...cells]) => `<tr><th scope="row">${t(...name)}</th>${cells.map(c => `<td${c === no ? ' class="no"' : ''}>${t(...c)}</td>`).join('')}</tr>`).join('')
    $('builds').innerHTML = builds.map(b => `<li><h3>${t(...b.name)}</h3><p>${t(...b.needs)}</p>${b.url ? `<a class="main" href="${b.url}">${t(...b.button)}</a>` : `<p>${t(...b.state)}</p>`}</li>`).join('')
    drawDemo()
  }
  $('lang').addEventListener('click', () => {
    zh = !zh
    try { localStorage.setItem('lang', zh ? 'zh' : 'en') } catch {}
    draw()
  })
  draw()
  typeInto($('heroDeck'), $('heroDesk'))
  typeInto($('demoKeys'), $('demoDesk'))
  const resized = new ResizeObserver(drawBar)
  resized.observe(stage)
}
