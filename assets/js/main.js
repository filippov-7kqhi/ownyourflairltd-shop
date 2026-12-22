/* Own Your Flair: mobile menu, smooth scrolling and legal dialogs */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  var menuButton = document.getElementById('menu-button');
  var mobileMenu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('hidden', !open);
    var iconOpen = menuButton.querySelector('[data-icon="open"]');
    var iconClose = menuButton.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  function menuIsOpen() {
    return menuButton && menuButton.getAttribute('aria-expanded') === 'true';
  }

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      setMenu(!menuIsOpen());
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuIsOpen()) {
        setMenu(false);
        menuButton.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && menuIsOpen()) setMenu(false);
    });
  }

  /* ---------- Smooth scrolling for in-page links ---------- */
  var anchorLinks = document.querySelectorAll('a[href^="#"]');
  Array.prototype.forEach.call(anchorLinks, function (link) {
    link.addEventListener('click', function (event) {
      var hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      setMenu(false);

      target.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });

      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
    });
  });

  /* ---------- Legal dialogs (Privacy Policy, Terms of Service) ---------- */
  var lastTrigger = null;

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      onDialogClosed();
    }
  }

  function onDialogClosed() {
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  var openers = document.querySelectorAll('[data-open-modal]');
  Array.prototype.forEach.call(openers, function (button) {
    button.addEventListener('click', function () {
      var dialog = document.getElementById(button.getAttribute('data-open-modal'));
      if (!dialog) return;
      lastTrigger = button;
      openDialog(dialog);
    });
  });

  var dialogs = document.querySelectorAll('dialog');
  Array.prototype.forEach.call(dialogs, function (dialog) {
    dialog.addEventListener('close', onDialogClosed);

    // Click on the backdrop (outside the content) closes the dialog
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });

    var closers = dialog.querySelectorAll('[data-close-modal]');
    Array.prototype.forEach.call(closers, function (button) {
      button.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });
  });

  // Esc fallback for browsers without native dialog support
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    Array.prototype.forEach.call(dialogs, function (dialog) {
      if (dialog.hasAttribute('open') && typeof dialog.showModal !== 'function') {
        closeDialog(dialog);
      }
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
