(() => {
 const key = 'wildYoungAgeStatus';
 const isGate = location.pathname.split('/').pop() === 'edad.html';
 const status = () => { try { return sessionStorage.getItem(key); } catch { return null; } };
 const save = value => { try { sessionStorage.setItem(key, value); return true; } catch { return false; } };
 if (!isGate) {
   if (status() !== 'adult') { document.documentElement.style.display = 'none'; location.replace('edad.html'); }
   window.addEventListener('pageshow', () => { if (status() !== 'adult') location.replace('edad.html'); });
   return;
 }
 const deny = () => { document.getElementById('age-title').textContent = 'Acceso restringido'; document.getElementById('age-actions').hidden = true; document.getElementById('age-message').textContent = 'No puedes ingresar a Wild Young si eres menor de 18 años.'; };
 if (status() === 'denied') deny();
 document.getElementById('age-no').addEventListener('click', () => { save('denied'); deny(); });
 document.getElementById('age-yes').addEventListener('click', () => { if (save('adult')) location.replace('index.html'); else document.getElementById('age-message').textContent = 'Habilita el almacenamiento del navegador para continuar.'; });
})();