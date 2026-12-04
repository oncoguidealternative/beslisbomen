/* Homepage (index.html): toont een kaart per tumor uit data/tumoren.json.
   - status "available": de kaart linkt naar zorgpad.html?tumor=<id>
   - andere status: de kaart opent een melding dat het zorgpad later volgt
   Kaarten staan op alfabetische volgorde van de titel.
   - Onder de titel "In voorbereiding" als een zorgpad nog geen beslisbomen heeft.
   - Zoeken over alle beslisbomen (js/search.js).
   Vakgebied ("vakgebied" in tumoren.json, standaard "gynaecologie"):
   - index.html (body zonder data-vakgebied) toont alleen gynaecologie (de site is puur gynaecologisch);
   - een pagina met body data-vakgebied="overig" zou alle andere vakgebieden tonen, met een kop per vakgebied
     (die pagina is er nu niet).
   Zonder "afbeelding" krijgt een kaart een effen tegel met de naam van het vakgebied. */
(function () {
  'use strict';

  const TUMOREN_URL = './data/tumoren.json';
  const GYN = 'gynaecologie';
  function vakgebied(t) { return String(t.vakgebied || GYN).toLowerCase(); }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }


  function init() {
    const grid = document.getElementById('tumor-grid');
    const errorMessage = document.getElementById('tumor-error');
    const dialog = document.getElementById('coming-soon-dialog');
    const dialogText = document.getElementById('coming-soon-text');
    const closeDialogButton = document.getElementById('close-dialog');
    if (!grid) return;

    let lastTrigger = null;

    function showComingSoon(tumor, card) {
      lastTrigger = card;
      const text = 'Het zorgpad ' + tumor.titel + ' wordt later toegevoegd.';
      if (dialog && typeof dialog.showModal === 'function') {
        dialogText.textContent = text;
        dialog.showModal();
      } else {
        window.alert(text);
      }
    }

    function makeCard(tumor) {
      const available = tumor.status === 'available';
      const card = document.createElement('a');
      card.className = 'tumor-card' + (available ? ' is-available' : ' is-coming-soon');
      card.href = available ? './zorgpad.html?tumor=' + encodeURIComponent(tumor.id) : '#';
      card.setAttribute('aria-label', available ? tumor.titel + ' openen' : tumor.titel + ', nog niet beschikbaar');

      if (tumor.afbeelding) {
        const image = document.createElement('img');
        image.className = 'tumor-image';
        image.src = './' + String(tumor.afbeelding).replace(/^\.\//, '');
        image.alt = '';
        image.width = 200;
        image.height = 200;
        image.loading = 'lazy';
        card.appendChild(image);
      } else {
        const tile = document.createElement('span');
        tile.className = 'tumor-tile';
        tile.setAttribute('aria-hidden', 'true');
        tile.textContent = capital(vakgebied(tumor));
        card.appendChild(tile);
      }

      const title = document.createElement('span');
      title.className = 'tumor-title';
      title.textContent = tumor.titel;
      card.appendChild(title);
      const meta = document.createElement('span');
      meta.className = 'tumor-meta';
      meta.setAttribute('data-meta-for', tumor.id);
      card.appendChild(meta);

      if (!available) {
        card.addEventListener('click', function (event) {
          event.preventDefault();
          showComingSoon(tumor, card);
        });
      }
      return card;
    }

    function render(data) {
      const all = Array.isArray(data.tumoren) ? data.tumoren.slice() : [];
      all.sort(function (a, b) {
        return a.titel.localeCompare(b.titel, 'nl', { sensitivity: 'base' });
      });
      const others = document.body.getAttribute('data-vakgebied') === 'overig';
      const tumors = all.filter(function (t) { return (vakgebied(t) === GYN) !== others; });
      grid.replaceChildren();
      if (others) {
        // Een kop per vakgebied, in alfabetische volgorde.
        const groups = {};
        tumors.forEach(function (t) { (groups[vakgebied(t)] = groups[vakgebied(t)] || []).push(t); });
        Object.keys(groups).sort().forEach(function (v) {
          const h = document.createElement('h2');
          h.className = 'vakgebied-title';
          h.textContent = capital(v);
          grid.appendChild(h);
          groups[v].forEach(function (tumor) { grid.appendChild(makeCard(tumor)); });
        });
      } else {
        tumors.forEach(function (tumor) { grid.appendChild(makeCard(tumor)); });
      }
      const link = document.getElementById('other-link');
      if (link) link.hidden = !all.some(function (t) { return vakgebied(t) !== GYN; });
      if (!tumors.length) showError('Er zijn nog geen zorgpaden beschikbaar.');
      addCounts();
    }

    // Zorgpaden zonder beslisbomen (uit dezelfde index als het zoeken) krijgen "In voorbereiding".
    function addCounts() {
      if (typeof Search === 'undefined') return;
      Search.index('./').then(function (items) {
        items.filter(function (it) { return !it.treeId; }).forEach(function (it) {
          const meta = grid.querySelector('[data-meta-for="' + it.tumorId + '"]');
          if (!meta) return;
          if (it.trees) return;
          meta.textContent = 'In voorbereiding';
          meta.closest('.tumor-card').classList.add('is-preparing');
        });
      }).catch(function () { /* zonder aantallen is de pagina ook bruikbaar */ });
    }


    const searchInput = document.getElementById('home-search');
    if (searchInput && typeof Search !== 'undefined') Search.attach(searchInput, { base: './' });

    function showError(text) {
      if (!errorMessage) return;
      errorMessage.hidden = false;
      errorMessage.textContent = text;
    }

    fetch(TUMOREN_URL)
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(render)
      .catch(function (error) {
        console.error('Tumoren laden mislukt:', error);
        showError('De zorgpaden konden niet worden geladen. Probeer de pagina opnieuw te openen.');
      });

    if (dialog) {
      if (closeDialogButton) closeDialogButton.addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });
      dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
