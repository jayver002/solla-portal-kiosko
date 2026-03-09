/* ============================================
   graph-service.js - Backend API client
   v2: Calls Azure Functions backend instead of
   Graph API directly. No secrets in frontend.
   ============================================ */

const GraphService = (function () {

    function _mockFindUser(documentNumber) {
        return new Promise(function (resolve) {
            setTimeout(function () {
                if (documentNumber === '000000') {
                    resolve(null);
                } else {
                    resolve({
                        displayName: 'Juan Carlos Pérez López',
                        extensionAttribute4: documentNumber,
                        extensionAttribute10: 'CN=Juan Carlos Pérez López,OU=Empleados,OU=Producción,DC=solla,DC=com',
                        userPrincipalName: 'jcperez@solla.com'
                    });
                }
            }, 1500);
        });
    }

    async function findUserByDocument(documentNumber) {
        if (AppConfig.isMockMode()) {
            console.log('[MOCK MODE] Simulando consulta para documento:', documentNumber);
            return _mockFindUser(documentNumber);
        }

        var backendUrl = AppConfig.get('BACKEND_URL');
        var lookupKey = AppConfig.get('LOOKUP_FUNCTION_KEY');

        var response = await fetch(backendUrl + '/lookup?code=' + lookupKey, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ documentNumber: documentNumber })
        });

        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            var errData = await response.json();
            throw new Error(errData.error || 'Error del servidor');
        }

        return await response.json();
    }

    return { findUserByDocument };
})();
