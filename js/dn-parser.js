/* ============================================
   dn-parser.js - Parse extensionAttribute10 (DN)
   Format: CN=Name,OU=Type,OU=Secondary,DC=Company,...
   ============================================ */

const DNParser = (function () {

    function parse(dnString) {
        const result = {
            cn: '',
            ou1: '',
            ou2: '',
            dc1: '',
            raw: dnString || ''
        };

        if (!dnString || typeof dnString !== 'string') {
            return result;
        }

        const parts = dnString.split(',');
        let ouCount = 0;
        let dcCount = 0;

        for (const part of parts) {
            const trimmed = part.trim();
            const eqIndex = trimmed.indexOf('=');
            if (eqIndex === -1) continue;

            const key = trimmed.substring(0, eqIndex).trim().toUpperCase();
            const value = trimmed.substring(eqIndex + 1).trim();

            if (key === 'CN' && !result.cn) {
                result.cn = value;
            } else if (key === 'OU') {
                ouCount++;
                if (ouCount === 1) result.ou1 = value;
                else if (ouCount === 2) result.ou2 = value;
            } else if (key === 'DC') {
                dcCount++;
                if (dcCount === 1) result.dc1 = value;
            }
        }

        return result;
    }

    function getUserName(dnString) {
        return parse(dnString).cn;
    }

    return { parse, getUserName };
})();
