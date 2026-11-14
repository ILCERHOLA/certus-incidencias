"use strict";
// ===== Arranque de la aplicación =====
(async () => {
  await cargar();                                   // 1. leer datos guardados
  const id = sessionStorage.getItem(SESION);        // 2. ¿ya había una sesión abierta?
  const usuario = db.users.find(u => u.id === id);
  if (usuario) iniciar(usuario);                    // 3. si sí, entrar directo
})();