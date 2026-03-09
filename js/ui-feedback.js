/* ============================================
   ui-feedback.js - Touch sound & visual effects
   ============================================ */

const UIFeedback = (function () {
    let _audioContext = null;

    function _getAudioContext() {
        if (!_audioContext) {
            _audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        return _audioContext;
    }

    function playKeySound() {
        try {
            const ctx = _getAudioContext();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, ctx.currentTime);
            gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.08);
        } catch (e) {
            // Audio not available, silently ignore
        }
    }

    function flashKey(element) {
        element.classList.add('key-pressed');
        setTimeout(function () {
            element.classList.remove('key-pressed');
        }, 150);
    }

    function onKeyTouch(element) {
        playKeySound();
        flashKey(element);
    }

    return { playKeySound, flashKey, onKeyTouch };
})();
