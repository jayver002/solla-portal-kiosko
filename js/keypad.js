/* ============================================
   keypad.js - Numeric keypad logic for ID entry
   Max 12 chars, numbers only, Borrar = backspace
   SIGUIENTE enabled at 6+ characters
   ============================================ */

const Keypad = (function () {
    const MAX_LENGTH = 12;
    const MIN_LENGTH_FOR_NEXT = 6;

    let _inputValue = '';
    let _inputElement = null;
    let _nextButton = null;
    let _onNext = null;

    function init(options) {
        _inputElement = document.getElementById(options.inputId);
        _nextButton = document.getElementById(options.nextButtonId);
        _onNext = options.onNext || null;

        var keys = document.querySelectorAll('#screen-keypad .key[data-value]');
        keys.forEach(function (key) {
            key.addEventListener('click', function () {
                UIFeedback.onKeyTouch(this);
                _addDigit(this.getAttribute('data-value'));
            });
        });

        var borrarBtn = document.getElementById(options.borrarId);
        borrarBtn.addEventListener('click', function () {
            UIFeedback.onKeyTouch(this);
            _removeLastDigit();
        });

        _nextButton.addEventListener('click', function () {
            if (!this.disabled && _onNext) {
                UIFeedback.onKeyTouch(this);
                _onNext(_inputValue);
            }
        });

        _updateDisplay();
    }

    function _addDigit(digit) {
        if (_inputValue.length >= MAX_LENGTH) return;
        _inputValue += digit;
        _updateDisplay();
    }

    function _removeLastDigit() {
        if (_inputValue.length === 0) return;
        _inputValue = _inputValue.slice(0, -1);
        _updateDisplay();
    }

    function _updateDisplay() {
        if (_inputElement) {
            _inputElement.value = _inputValue;
        }
        if (_nextButton) {
            var isEnabled = _inputValue.length >= MIN_LENGTH_FOR_NEXT;
            _nextButton.disabled = !isEnabled;
            if (isEnabled) {
                _nextButton.classList.add('enabled');
            } else {
                _nextButton.classList.remove('enabled');
            }
        }
    }

    function reset() {
        _inputValue = '';
        _updateDisplay();
    }

    function getValue() {
        return _inputValue;
    }

    return { init, reset, getValue };
})();
