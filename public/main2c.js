/* main2c.js: aksi tombol Tutorial (mulai pelajaran dan masuk dari halaman login) */
(function () {
  var C = window.CERDAS, A = C.A;
  A['tut-mulai'] = function (el) { C.tut.mulai(el.getAttribute('data-id'), el.getAttribute('data-mode')); };
  A['tut-login'] = function () { C.setRole('UMUM'); C.session.auth = true; C.saveSession(); C.go('#/tutorial'); };
})();
