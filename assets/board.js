/* Offline board export. No remote fonts, requests or persistent storage. */
(function () {
  'use strict';
  const paper = '#f8f7f2', ink = '#162f2a', rust = '#365947', rule = '#c9bcae';
  const serif = 'Georgia, "Times New Roman", serif', sans = 'Arial, sans-serif';

  function readPhoto(src) {
    return new Promise((resolve, reject) => {
      if(!/^assets\/(jade|linen|tide|ink)\.jpg$/.test(src)) return reject(new Error('Select a room.'));
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not open the embedded photograph.'));
      image.src = src;
    });
  }

  window.saveBoard = async function saveBoard(p) {
    if (!['linen', 'jade', 'tide', 'ink'].includes(p.slug) || p.swatches.length !== 4) {
      throw new Error('Select a complete design palette.');
    }
    const photo = await readPhoto(p.photo);
    const same = !p.finishPhoto || p.finishPhoto === p.photo;
    const accent = same ? photo : await readPhoto(p.finishPhoto);
    const board = document.createElement('canvas');
    board.width = 1440;
    board.height = 1920;
    const c = board.getContext('2d');
    c.imageSmoothingQuality = 'high';
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const line = y => rect(72, y, 1296, 1.5, rule);
    const setFont = (size, family, face) => { c.font = face + ' ' + size + 'px ' + family; };
    function label(text, x, y, size, family, color, maxWidth, face='normal', align='left', tracking=0) {
      c.save();
      c.textAlign = align;
      c.fillStyle = color;
      if ('letterSpacing' in c) c.letterSpacing = tracking + 'px';
      do { setFont(size--, family, face); } while (c.measureText(text).width > maxWidth && size >= 19);
      c.fillText(text, x, y, maxWidth);
      c.restore();
    }
    const cap = (text, x, y, color=rust, align='left') =>
      label(text.toUpperCase(), x, y, 20, sans, color, 510, 'bold', align, 3.4);
    function paragraph(text, y, height, fontSize, family, face) {
      const width = 728;
      const words = String(text).trim().split(/\s+/);
      let lines, step;
      do {
        setFont(fontSize, family, face);
        step = Math.round(fontSize * 1.29);
        lines = [];
        let line = '';
        for (const word of words) {
          const trial = line ? line + ' ' + word : word;
          if (line && c.measureText(trial).width > width) {
            lines.push(line);
            line = word;
          } else line = trial;
        }
        if (line) lines.push(line);
        fontSize--;
      } while (step * lines.length > height && fontSize >= 17);
      c.fillStyle = ink;
      lines.forEach((text, i) => c.fillText(text, 72, y + step * i, width));
    }
    function cover(image, x, y, w, h, zoom=1) {
      const iw = image.naturalWidth, ih = image.naturalHeight;
      const scale = Math.max(w / iw, h / ih) * zoom;
      const sw = w / scale, sh = h / scale;
      c.drawImage(image, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
    }

    rect(0, 0, 1440, 1920, paper);
    cover(photo, 0, 0, 1440, 960);
    const shade = c.createLinearGradient(0, 0, 0, 960);
    [[0,.76],[.11,.48],[.25,0],[.6,0],[.81,.43],[1,.83]].forEach(([t,a]) =>
      shade.addColorStop(t, 'rgba(25,18,12,' + a + ')'));
    rect(0, 0, 1440, 960, shade);

    // Nested arches echo the mirror above a vanity.
    c.strokeStyle = paper;
    c.lineWidth = 2.8;
    for (const r of [23, 16, 9]) {
      c.beginPath();
      c.moveTo(96-r, 101);
      c.arc(96, 66, r, Math.PI, Math.PI * 2);
      c.lineTo(96+r, 101);
      c.stroke();
    }
    label('Room Study', 140, 92, 52, serif, paper, 470, 'italic');
    cap('Personal design board', 1368, 83, paper, 'right');
    rect(72, 134, 1296, 1.6, 'rgba(255,255,255,.66)');
    label(p.style, 68, 887, 134, serif, paper, 1030);
    cap('Style study', 1368, 881, paper, 'right');

    // The color fields read as wide paper samples with quiet hairline borders.
    p.swatches.forEach(({name, hex}, i) => {
      const x = 72 + i * 328;
      rect(x, 1010, 312, 102, hex);
      c.strokeStyle = 'rgba(39,35,31,.13)';
      c.lineWidth = 1.5;
      c.strokeRect(x + .75, 1010.75, 310.5, 100.5);
      label(name, x, 1155, 30, serif, ink, 310);
    });
    line(1197);

    cap('Your priority', 72, 1257);
    label(p.priority, 70, 1322, 54, serif, ink, 728);
    paragraph(p.idea, 1376, 157, 30, sans, 'normal');
    cap('Ask your designer', 72, 1563);
    paragraph(p.question, 1618, 150, 36, serif, 'italic');

    cover(accent, 858, 1241, 510, 346, same ? 1.6 : 1);
    cap('Finish inspiration', 858, 1633);
    label(p.finish, 857, 1696, 48, serif, ink, 510);

    line(1744);
    [['Project', p.scope, 72, 470], ['Area', p.market, 585, 348],
      ['Timeline', p.timeline, 982, 386]].forEach(([title, value, x, w]) => {
      cap(title, x, 1792);
      label(value, x, 1840, 34, serif, ink, w);
    });
    rect(0, 1869, 1440, 51, ink);
    label('Room Study   /   Bathroom planning guide', 72, 1902, 22, sans, paper, 810);
    label('Interior visualization', 1368, 1902, 22, sans, paper, 420, 'normal', 'right');

    const file = await new Promise((resolve, reject) => board.toBlob(blob =>
      blob ? resolve(blob) : reject(new Error('Board export could not finish.')), 'image/png'));
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.download = 'Room_Study_' + p.slug + '.png';
    link.href = url;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    return board;
  };
})();
