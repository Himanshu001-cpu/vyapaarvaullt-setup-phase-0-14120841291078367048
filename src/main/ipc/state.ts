// In-memory session state
let isAuthenticated = false;

export function setAuthenticated(status: boolean) {
  isAuthenticated = status;
}

export function getAuthenticated() {
  return isAuthenticated;
}

export function resetAuthenticated() {
  isAuthenticated = false;
  const { closeDatabase } = require('../database');
  closeDatabase();
}
