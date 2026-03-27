import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to extract data from response
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Dashboard Endpoints
 */
export const getDashboardStats = () => api.get("/api/dashboard/stats");
export const getDashboardThreats = () => api.get("/api/dashboard/threats");
export const getDashboardAttackTypes = () => api.get("/api/dashboard/attack-types");
export const getDashboardRecent = () => api.get("/api/dashboard/recent");

/**
 * Alerts Endpoints
 */
export const getAlerts = () => api.get("/api/alerts");
export const getAlertSummary = () => api.get("/api/alerts/summary");
export const getAlertIncidents = () => api.get("/api/alerts/incidents");
export const getAlertsHealth = () => api.get("/api/alerts/health");

/**
 * Scanning Endpoints
 */
export const scanMalware = (formData) => 
  api.post("/scan/malware", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const scanMalwareDemo = (formData) => 
  api.post("/scan/malware/demo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const scanPhishing = (url) => api.post("/scan/phishing", { url });

/**
 * Red Team Endpoints
 */
export const getRedTeamScenarios = () => api.get("/api/red-team/scenarios");
export const runRedTeamSimulation = (payload) => api.post("/api/red-team/simulate", payload);

/**
 * Health Endpoints
 */
export const getHealth = () => api.get("/health");
export const getMalwareHealth = () => api.get("/scan/malware/health");
export const getPhishingHealth = () => api.get("/scan/phishing/health");
export const getRedTeamHealth = () => api.get("/api/red-team/health");

/**
 * Policy Chat Endpoints
 */
export const getPolicySources = () => api.get("/api/policy/sources");
export const askPolicyQuestion = (query) => api.post("/api/policy/ask", { query });
export const getPolicyHealth = () => api.get("/api/policy/health");

/**
 * Honeypot Endpoints
 */
export const getHoneypotOverview = () => api.get("/api/honeypot/overview");
export const getHoneypotDecoys = () => api.get("/api/honeypot/decoys");
export const getHoneypotSessions = () => api.get("/api/honeypot/sessions");
export const getHoneypotProfiles = () => api.get("/api/honeypot/profiles");
export const getHoneypotRules = () => api.get("/api/honeypot/rules");
export const simulateHoneypotInteraction = () => api.post("/api/honeypot/simulate");
export const getHoneypotHealth = () => api.get("/api/honeypot/health");

export default api;
