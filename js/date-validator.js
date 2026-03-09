/* ============================================
   date-validator.js - Date entry with auto-format
   User types 8 digits → displayed as DD/MM/AAAA
   Validates day/month/year including leap years
   ============================================ */

const DateValidator = (function () {
    let _digits = '';
    let _inputElement = null;
    let _nextButton = null;
    let _onNext = null;

    function init(options) {
        _inputElement = document.getElementById(options.inputId);
        _nextButton = document.getElementById(options.nextButtonId);
        _onNext = options.onNext || null;

        var keys = document.querySelectorAll('#screen-date .date-key');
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
                _onNext(_digits);
            }
        });

        _updateDisplay();
    }

    function _addDigit(digit) {
        if (_digits.length >= 8) return;
        _digits += digit;
        _updateDisplay();
    }

    function _removeLastDigit() {
        if (_digits.length === 0) return;
        _digits = _digits.slice(0, -1);
        _updateDisplay();
    }

    function _formatForDisplay(digits) {
        if (digits.length <= 2) return digits;
        if (digits.length <= 4) return digits.substring(0, 2) + '/' + digits.substring(2);
        return digits.substring(0, 2) + '/' + digits.substring(2, 4) + '/' + digits.substring(4);
    }

    function _isValidDate(digits) {
        if (digits.length !== 8) return false;

        var day = parseInt(digits.substring(0, 2), 10);
        var month = parseInt(digits.substring(2, 4), 10);
        var year = parseInt(digits.substring(4, 8), 10);

        if (month < 1 || month > 12) return false;

        var currentYear = new Date().getFullYear();
        if (year > currentYear) return false;
        if (year < 1900) return false;

        var daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

        if (_isLeapYear(year)) {
            daysInMonth[2] = 29;
        }

        if (day < 1 || day > daysInMonth[month]) return false;

        return true;
    }

    function _isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    }

    function _updateDisplay() {
        if (_inputElement) {
            _inputElement.value = _formatForDisplay(_digits);
        }
        if (_nextButton) {
            var isValid = _isValidDate(_digits);
            _nextButton.disabled = !isValid;
            if (isValid) {
                _nextButton.classList.add('enabled');
            } else {
                _nextButton.classList.remove('enabled');
            }
        }
    }

    function reset() {
        _digits = '';
        _updateDisplay();
    }

    function getRawDigits() {
        return _digits;
    }

    return { init, reset, getRawDigits };
})();
