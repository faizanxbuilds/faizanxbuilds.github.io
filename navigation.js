const navigationMenu = document.querySelector('.wk-menu');
document.addEventListener('click', event => {
  if (navigationMenu.open && !navigationMenu.contains(event.target)) navigationMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigationMenu.open) {
    navigationMenu.open = false;
    navigationMenu.querySelector('summary').focus();
  }
});
addEventListener('pageshow', () => { navigationMenu.open = false; });
