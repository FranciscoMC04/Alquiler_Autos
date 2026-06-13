(function () {
  const html = document.documentElement
  const toggleBtn = document.getElementById('theme-toggle')
  const mobileBtn = document.getElementById('mobile-menu-btn')
  const mobileMenu = document.getElementById('mobile-menu')

  function setTheme(dark) {
    html.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', dark ? 'Modo claro' : 'Modo oscuro')
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      setTheme(!html.classList.contains('dark'))
    })
  }

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = !mobileMenu.classList.contains('hidden')
      mobileMenu.classList.toggle('hidden', isOpen)
      mobileBtn.setAttribute('aria-expanded', String(!isOpen))
    })

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden')
        mobileBtn.setAttribute('aria-expanded', 'false')
      })
    })
  }
})()
