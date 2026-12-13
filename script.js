const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');

const aboutLink = navigation?.querySelector('a[href="about.html"]');
if (aboutLink && !aboutLink.closest('.nav-dropdown')) {
  const dropdown = document.createElement('div');
  dropdown.className = 'nav-dropdown';
  const toggle = document.createElement('button');
  toggle.className = 'nav-dropdown-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', '유족회 소개 하위 메뉴 열기');
  toggle.innerHTML = '<span aria-hidden="true">⌄</span>';
  const submenu = document.createElement('div');
  submenu.className = 'nav-submenu';
  submenu.setAttribute('aria-label', '유족회 소개 메뉴');
  submenu.innerHTML = '<a href="about.html#intro">유족회 소개</a><a href="about.html#purpose">우리가 함께하는 이유</a><a href="about.html#direction">유족회 활동 방향</a>';
  aboutLink.parentNode.replaceChild(dropdown, aboutLink);
  dropdown.append(aboutLink, toggle, submenu);

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    dropdown.classList.toggle('is-open', !isOpen);
  });
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation.classList.toggle('open', !isOpen);
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    navigation.querySelector('.nav-dropdown')?.classList.remove('is-open');
    navigation.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const dropdown = navigation.querySelector('.nav-dropdown.is-open');
    if (dropdown) {
      dropdown.classList.remove('is-open');
      const toggle = dropdown.querySelector('.nav-dropdown-toggle');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
      return;
    }
  }
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
    menuButton.focus();
  }
});

