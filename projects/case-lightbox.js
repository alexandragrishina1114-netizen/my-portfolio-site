const lightbox = document.querySelector('.case-lightbox');

if (lightbox && typeof lightbox.showModal === 'function') {
  const fullImage = lightbox.querySelector('img');
  const scrollArea = lightbox.querySelector('.case-lightbox__scroll');

  document.querySelectorAll('a[data-case-lightbox]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      fullImage.alt = link.querySelector('img').alt;
      fullImage.dataset.photoTone = link.dataset.photoTone ?? '';
      fullImage.src = link.href;
      lightbox.showModal();
      scrollArea.scrollTop = 0;
    });
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}
