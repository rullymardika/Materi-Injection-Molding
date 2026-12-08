/* Penyesuaian tampilan untuk layar kecil.
   Sengaja tanpa ketergantungan luar. Bila skrip gagal dimuat,
   halaman tetap terbaca karena perbaikan utama ada di CSS. */
(function () {
  'use strict';

  var ponsel = window.matchMedia('(max-width: 820px)');

  /* Tabel lebar: tandai agar bisa digeser, dan beri keterangan sekali saja. */
  function tandaTabel() {
    var daftar = document.querySelectorAll('table.tbl');
    for (var i = 0; i < daftar.length; i++) {
      var t = daftar[i];
      var perlu = t.scrollWidth > t.clientWidth + 2;
      t.classList.toggle('is-scroll', perlu);

      var berikut = t.nextElementSibling;
      var adaHint = berikut && berikut.classList && berikut.classList.contains('tblhint');
      if (perlu && !adaHint) {
        var h = document.createElement('div');
        h.className = 'tblhint';
        h.textContent = 'Geser tabel ke samping untuk melihat kolom lainnya.';
        t.insertAdjacentElement('afterend', h);
      }
    }
  }

  /* Diagram lebar: jangan dikecilkan sampai teksnya tidak terbaca.
     Diagram dibiarkan pada ukuran aslinya dan boleh digeser ke samping. */
  function siapkanDiagram() {
    var gambar = document.querySelectorAll('figure.anim, figure.fig');
    for (var i = 0; i < gambar.length; i++) {
      var fig = gambar[i];
      if (fig.classList.contains('pan')) continue;

      var svg = fig.querySelector('svg');
      if (!svg || !svg.viewBox || !svg.viewBox.baseVal) continue;

      var lebarAsli = svg.viewBox.baseVal.width;
      if (!lebarAsli || lebarAsli < 520) continue;

      var lebar = Math.min(Math.max(lebarAsli * 0.9, 480), 900);
      fig.style.setProperty('--sw', Math.round(lebar) + 'px');
      fig.classList.add('pan');

      var hint = document.createElement('div');
      hint.className = 'panhint';
      hint.textContent = 'Geser ke samping untuk melihat seluruh diagram.';
      fig.insertAdjacentElement('afterend', hint);
    }
  }

  /* Tombol kembali ke atas — hanya untuk layar kecil. */
  function tombolAtas() {
    var b = document.createElement('button');
    b.id = 'ke-atas';
    b.type = 'button';
    b.textContent = '↑';
    b.setAttribute('aria-label', 'Kembali ke atas');
    b.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(b);

    var tampil = function () {
      b.classList.toggle('tampil', ponsel.matches && window.pageYOffset > 700);
    };
    window.addEventListener('scroll', tampil, { passive: true });
    window.addEventListener('resize', tampil);
    tampil();
  }

  /* Istilah Mandarin jangan dipotong di tengah kata saat baris berganti.
     Setiap rangkaian huruf Han dibungkus <span class="cjk"> yang tidak boleh
     dipatahkan. Isi <svg> dan <script> dilewati karena bukan teks HTML. */
  function rapikanIstilahHan() {
    var HAN = /[\u3400-\u4dbf\u4e00-\u9fff]/;
    var HAN_RUN = /[\u3400-\u4dbf\u4e00-\u9fff]+/g;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var kandidat = [], n;

    while ((n = walker.nextNode())) {
      var induk = n.parentNode;
      if (!induk || !induk.tagName) continue;
      var tag = induk.tagName.toLowerCase();
      if (tag === 'script' || tag === 'style' || tag === 'text' || tag === 'tspan') continue;
      if (induk.closest && induk.closest('svg')) continue;
      if (!HAN.test(n.nodeValue)) continue;
      kandidat.push(n);
    }

    for (var i = 0; i < kandidat.length; i++) {
      var node = kandidat[i];
      var teks = node.nodeValue;
      var frag = document.createDocumentFragment();
      var posisi = 0, m;

      HAN_RUN.lastIndex = 0;
      while ((m = HAN_RUN.exec(teks))) {
        if (m.index > posisi) {
          frag.appendChild(document.createTextNode(teks.slice(posisi, m.index)));
        }
        var sp = document.createElement('span');
        sp.className = 'cjk';
        sp.textContent = m[0];
        frag.appendChild(sp);
        posisi = m.index + m[0].length;
      }
      if (posisi === 0) continue;
      if (posisi < teks.length) {
        frag.appendChild(document.createTextNode(teks.slice(posisi)));
      }
      node.parentNode.replaceChild(frag, node);
    }
  }

  function jalan() {
    rapikanIstilahHan();
    tandaTabel();
    siapkanDiagram();
    tombolAtas();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', jalan);
  } else {
    jalan();
  }

  window.addEventListener('resize', tandaTabel);
})();
