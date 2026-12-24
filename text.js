{
  let stored = null
  try { stored = localStorage.getItem('lang') } catch {}
  let zh = stored ? stored === 'zh' : /^zh/i.test(navigator.language)
  const texts = [...document.querySelectorAll('[data-zh]')].map(el => [el, el.innerHTML, el.dataset.zh])
  const button = document.getElementById('lang')
  function draw() {
    document.documentElement.lang = zh ? 'zh-Hans' : 'en'
    for (const [el, en, cn] of texts) el.innerHTML = zh ? cn : en
    button.textContent = zh ? 'English' : '中文'
    button.lang = zh ? 'en' : 'zh-Hans'
  }
  button.addEventListener('click', () => {
    zh = !zh
    try { localStorage.setItem('lang', zh ? 'zh' : 'en') } catch {}
    draw()
  })
  draw()
}
