// Spotify Authentication
import { SPOTIFY_AUTH_URL, SPOTIFY_TOKEN_URL, SCOPES } from './config.js';
import { generateCodeVerifier, generateCodeChallenge } from './crypto.js';
import { generateRandomString } from './utils.js';

export function defaultRedirect() {
  if (window.location.protocol === 'file:') {
    return 'http://127.0.0.1:8000/';
  }
  return window.location.origin + window.location.pathname;
}

export function loadConfig() {
  const storedClientId = localStorage.getItem('spotify_client_id');
  const storedRedirect = localStorage.getItem('spotify_redirect_uri');
  return {
    clientId: storedClientId || '',
    redirectUri: storedRedirect || defaultRedirect()
  };
}

export function saveConfig(clientId, redirectUri) {
  localStorage.setItem('spotify_client_id', clientId);
  localStorage.setItem('spotify_redirect_uri', redirectUri);
}

export function restoreSession() {
  return {
    accessToken: sessionStorage.getItem('spotify_access_token') || '',
    refreshToken: sessionStorage.getItem('spotify_refresh_token') || '',
    expiresAt: Number(sessionStorage.getItem('spotify_expires_at') || 0)
  };
}

export function hasValidToken(expiresAt) {
  return Date.now() < expiresAt - 60000;
}

export function storeToken(data, currentRefreshToken) {
  const accessToken = data.access_token;
  const refreshToken = data.refresh_token || currentRefreshToken;
  const expiresAt = Date.now() + data.expires_in * 1000;

  sessionStorage.setItem('spotify_access_token', accessToken);
  sessionStorage.setItem('spotify_refresh_token', refreshToken || '');
  sessionStorage.setItem('spotify_expires_at', String(expiresAt));

  return { accessToken, refreshToken, expiresAt };
}

export async function startAuth(clientId, redirectUri) {
  if (!clientId) {
    throw new Error('Please enter a client ID.');
  }
  if (window.location.protocol === 'file:') {
    throw new Error('Use a local server instead of file:// for Spotify auth.');
  }

  saveConfig(clientId, redirectUri);

  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);
  const stateValue = generateRandomString(16);

  sessionStorage.setItem('spotify_code_verifier', verifier);
  sessionStorage.setItem('spotify_auth_state', stateValue);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES.join(' '),
    redirect_uri: redirectUri,
    state: stateValue,
    code_challenge_method: 'S256',
    code_challenge: challenge
  });

  window.location.assign(SPOTIFY_AUTH_URL + '?' + params.toString());
}

export async function handleAuthRedirect(clientId, redirectUri) {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const error = params.get('error');

  if (error) {
    clearUrlParams();
    throw new Error('Spotify authorization error: ' + error);
  }

  if (!code) {
    return null;
  }

  const stateParam = params.get('state');
  const storedState = sessionStorage.getItem('spotify_auth_state');
  const verifier = sessionStorage.getItem('spotify_code_verifier');

  if (!storedState || stateParam !== storedState) {
    clearUrlParams();
    throw new Error('Authorization state mismatch. Try again.');
  }

  if (!verifier) {
    clearUrlParams();
    throw new Error('Missing PKCE verifier. Try again.');
  }

  const tokenData = await exchangeToken(code, verifier, clientId, redirectUri);
  clearUrlParams();
  return tokenData;
}

async function exchangeToken(code, verifier, clientId, redirectUri) {
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier
  });

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || 'Token exchange failed.');
  }
  return storeToken(data, '');
}

export async function refreshAccessToken(clientId, refreshToken) {
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'refresh_token',
    refresh_token: refreshToken
  });

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error('Token refresh failed.');
  }
  return storeToken(data, refreshToken);
}

export function clearSession() {
  sessionStorage.removeItem('spotify_access_token');
  sessionStorage.removeItem('spotify_refresh_token');
  sessionStorage.removeItem('spotify_expires_at');
  sessionStorage.removeItem('spotify_code_verifier');
  sessionStorage.removeItem('spotify_auth_state');
}

function clearUrlParams() {
  window.history.replaceState({}, document.title, window.location.pathname);
}
