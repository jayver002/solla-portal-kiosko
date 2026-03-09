/* ============================================
   app.js - Main application flow controller
   v2: Date validation via backend API
   ============================================ */

const App = (function () {
    let _currentUser = null;
    let _inactivityTimer = null;
    const INACTIVITY_TIMEOUT = 45000; // 45 seconds

    async function init() {
        try {
            await AppConfig.load();
        } catch (err) {
            _showMessage('Error al cargar configuración: ' + err.message, 15000);
            return;
        }

        Keypad.init({
            inputId: 'doc-input',
            nextButtonId: 'btn-siguiente',
            borrarId: 'btn-borrar',
            onNext: _onDocumentSubmit
        });

        DateValidator.init({
            inputId: 'date-input',
            nextButtonId: 'btn-date-siguiente',
            borrarId: 'btn-date-borrar',
            onNext: _onDateSubmit
        });

        document.getElementById('btn-correcto').addEventListener('click', function () {
            UIFeedback.onKeyTouch(this);
            _onCorrect();
        });

        document.getElementById('btn-incorrecto').addEventListener('click', function () {
            UIFeedback.onKeyTouch(this);
            _onIncorrect();
        });

        _startInactivityTimer();
        _setupActivityListeners();

        _showScreen('screen-keypad');
    }

    // ---- Screen Navigation ----

    function _showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(function (s) {
            s.classList.remove('active');
        });
        var screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
        }
        _resetInactivityTimer();
    }

    // ---- Document Submit Flow ----

    async function _onDocumentSubmit(documentNumber) {
        _showScreen('screen-processing');

        try {
            var user = await GraphService.findUserByDocument(documentNumber);

            if (!user) {
                _showMessage('Usuario no registrado', 10000);
                return;
            }

            _currentUser = user;

            var parsedDN = DNParser.parse(user.extensionAttribute10);
            var displayName = parsedDN.cn || user.displayName || 'Usuario';

            document.getElementById('user-name-display').textContent = displayName.toUpperCase();
            _showScreen('screen-confirm');

        } catch (err) {
            _showMessage('Error: ' + err.message, 15000);
        }
    }

    // ---- Confirm Screen Actions ----

    function _onCorrect() {
        _showScreen('screen-date');
    }

    function _onIncorrect() {
        _showMessage('Ingreso no autorizado', 5000);
    }

    // ---- Date Submit Flow ----

    async function _onDateSubmit(rawDigits) {
        if (AppConfig.isMockMode()) {
            if (rawDigits === '11111911') {
                _onAuthSuccess();
            } else {
                _showMessage('El dato no es válido', 5000);
            }
            return;
        }

        _showScreen('screen-processing');

        try {
            var backendUrl = AppConfig.get('BACKEND_URL');
            var validateDateKey = AppConfig.get('VALIDATE_DATE_FUNCTION_KEY');
            var documentNumber = _currentUser ? _currentUser.extensionAttribute4 : '';

            var response = await fetch(backendUrl + '/validate-date?code=' + validateDateKey, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    documentNumber: documentNumber,
                    date: rawDigits
                })
            });

            if (!response.ok) {
                _showMessage('Error del servidor', 10000);
                return;
            }

            var result = await response.json();

            if (result.success) {
                _onAuthSuccess();
            } else {
                _showMessage('El dato no es válido', 5000);
            }
        } catch (err) {
            _showMessage('Error: ' + err.message, 15000);
        }
    }

    // ---- Success ----

    function _onAuthSuccess() {
        localStorage.setItem('var_go', '1');
        _showScreen('screen-success');

        setTimeout(function () {
            window.location.href = 'destination.html';
        }, 5000);
    }

    // ---- Message / Error Screen ----

    function _showMessage(text, autoCloseMs) {
        document.getElementById('message-text').textContent = text;
        _showScreen('screen-message');

        if (autoCloseMs) {
            setTimeout(function () {
                _closeWindow();
            }, autoCloseMs);
        }
    }

    // ---- Close / Redirect ----

    function _closeWindow() {
        localStorage.setItem('var_go', '0');

        try {
            window.close();
        } catch (e) {
            // window.close() may not work in all contexts
        }

        // Fallback: redirect to SiteKiosk home
        setTimeout(function () {
            var homeUrl = AppConfig.get('SITEKIOSK_HOME_URL') || 'about:blank';
            window.location.href = homeUrl;
        }, 500);
    }

    // ---- Inactivity Timer ----

    function _startInactivityTimer() {
        _inactivityTimer = setTimeout(function () {
            _closeWindow();
        }, INACTIVITY_TIMEOUT);
    }

    function _resetInactivityTimer() {
        if (_inactivityTimer) {
            clearTimeout(_inactivityTimer);
        }
        _startInactivityTimer();
    }

    function _setupActivityListeners() {
        var events = ['click', 'touchstart', 'touchmove', 'keydown'];
        events.forEach(function (eventName) {
            document.addEventListener(eventName, function () {
                _resetInactivityTimer();
            }, { passive: true });
        });
    }

    return { init };
})();

// ---- Bootstrap ----
document.addEventListener('DOMContentLoaded', function () {
    App.init();
});
