var {jwtDecode} = require('jwt-decode')

function isTokenExpired(token) {
    var decoded = jwtDecode(token);
    if (decoded.exp < Date.now() / 1000) {
        return true
    } else {
        return false
    }

    return false
}

export { isTokenExpired }