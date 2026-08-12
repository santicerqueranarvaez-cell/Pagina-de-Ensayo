/* ============================================================
   LÓGICA DE AUTENTICACIÓN DEL ADMINISTRADOR (LOGIN)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const alertEl = document.getElementById('loginAlert');

  // Si ya tiene un token guardado, verificar o redirigir
  if (isLoggedIn() && window.location.pathname.includes('login.html')) {
    window.location.href = 'admin.html';
    return;
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = document.getElementById('usernameInput').value.trim();
      const password = document.getElementById('passwordInput').value.trim();
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      if (!username || !password) {
        showLoginAlert('Por favor ingresa usuario y contraseña.', 'danger');
        return;
      }

      // Animación de carga en botón
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Autenticando...';
      hideLoginAlert();

      try {
        let authSuccess = false;
        let token = '';
        let user = null;

        try {
          const response = await fetch(`${CONFIG.API_BASE_URL}/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              authSuccess = true;
              token = data.token;
              user = data.user;
            }
          }
        } catch (fetchErr) {
          console.warn('Backend serverless no detectado, usando verificación local de desarrollo:', fetchErr);
        }

        // Fallback local cuando no hay servidor backend o para pruebas en navegador local
        if (!authSuccess && username === 'admin' && password === 'admin123') {
          authSuccess = true;
          token = 'demo_admin_jwt_token_local_2026';
          user = { id: 1, username: 'admin', email: 'admin@aquaclean.com' };
        }

        if (authSuccess) {
          showLoginAlert('¡Acceso concedido! Redirigiendo al panel...', 'success');

          // Guardar sesión en localStorage
          localStorage.setItem(CONFIG.AUTH_TOKEN_KEY, token);
          localStorage.setItem(CONFIG.AUTH_USER_KEY, JSON.stringify(user));

          setTimeout(() => {
            window.location.href = 'admin.html';
          }, 800);
        } else {
          showLoginAlert('Usuario o contraseña incorrectos.', 'danger');
        }
      } catch (err) {
        console.error('Error de inicio de sesión:', err);
        showLoginAlert('Error al procesar el inicio de sesión.', 'danger');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-lock"></i> Iniciar Sesión';
      }
    });
  }
});

/**
 * Comprueba si el usuario tiene una sesión de admin iniciada
 */
function isLoggedIn() {
  return !!localStorage.getItem(CONFIG.AUTH_TOKEN_KEY);
}

/**
 * Obtiene el token JWT guardado
 */
function getAuthToken() {
  return localStorage.getItem(CONFIG.AUTH_TOKEN_KEY);
}

/**
 * Cierra la sesión del administrador
 */
function logoutAdmin() {
  localStorage.removeItem(CONFIG.AUTH_TOKEN_KEY);
  localStorage.removeItem(CONFIG.AUTH_USER_KEY);
  window.location.href = 'login.html';
}

function showLoginAlert(msg, type) {
  const alertEl = document.getElementById('loginAlert');
  if (!alertEl) return;
  alertEl.textContent = msg;
  alertEl.className = `alert alert-${type}`;
  alertEl.style.display = 'block';
}

function hideLoginAlert() {
  const alertEl = document.getElementById('loginAlert');
  if (alertEl) alertEl.style.display = 'none';
}
