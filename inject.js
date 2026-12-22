// Runs inside the stored BearingCalc page. Adds what a Home Screen app lacks on iPhone.
(() => {
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  // Save: a Home Screen app has no download list, so offer the share sheet (Save to Files) instead.
  if (standalone && navigator.canShare) {
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (!this.download || !this.href.startsWith('blob:')) return click.call(this);
      const name = this.download;
      fetch(this.href).then((r) => r.blob()).then(async (blob) => {
        const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
        if (!navigator.canShare({ files: [file] })) throw new Error('This file type cannot be shared from the app.');
        await navigator.share({ files: [file] });
      }).catch((e) => { if (e.name !== 'AbortError') alert(`The file was not saved: ${e.message}`); });
    };
  }

  // No address bar here, so the page ends with a link to the setup page (to change version).
  addEventListener('load', () => {
    const css = document.createElement('style');
    css.textContent = '#bc-setup{display:block;padding:14px;text-align:center;background:#172238;color:#fff;font:600 15px system-ui}'
      + '@media print{#bc-setup{display:none}}'
      // A second window has no way back in a Home Screen app; the docs already open over the page.
      + (standalone ? '[data-dv="tab"]{display:none}' : '');
    const a = document.createElement('a');
    a.id = 'bc-setup';
    a.href = './?setup';
    a.textContent = 'Change BearingCalc version';
    document.head.append(css);
    document.documentElement.append(a);
  });
})();
