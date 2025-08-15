// Cloud Storage OAuth Authentication Handler
// This file handles OAuth callbacks and token management for cloud storage providers

interface CloudAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

interface CloudTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  provider: string;
  userId: string;
}

// Configuration for different cloud providers
export const getCloudAuthConfig = (provider: string): CloudAuthConfig => {
  switch (provider) {
    case 'google-drive':
      return {
        clientId: process.env.GOOGLE_DRIVE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_DRIVE_CLIENT_SECRET || '',
        redirectUri: `${process.env.BASE_URL}/api/cloud-auth/callback/google-drive`,
        scopes: ['https://www.googleapis.com/auth/drive.readonly']
      };
    case 'dropbox':
      return {
        clientId: process.env.DROPBOX_CLIENT_ID || '',
        clientSecret: process.env.DROPBOX_CLIENT_SECRET || '',
        redirectUri: `${process.env.BASE_URL}/api/cloud-auth/callback/dropbox`,
        scopes: ['files.content.read']
      };
    case 'onedrive':
      return {
        clientId: process.env.ONEDRIVE_CLIENT_ID || '',
        clientSecret: process.env.ONEDRIVE_CLIENT_SECRET || '',
        redirectUri: `${process.env.BASE_URL}/api/cloud-auth/callback/onedrive`,
        scopes: ['https://graph.microsoft.com/files.read']
      };
    default:
      throw new Error(`Unsupported cloud provider: ${provider}`);
  }
};

// Generate OAuth authorization URL
export const getAuthorizationUrl = (provider: string, state: string): string => {
  const config = getCloudAuthConfig(provider);
  
  switch (provider) {
    case 'google-drive':
      return `https://accounts.google.com/oauth/authorize?` +
        `client_id=${config.clientId}&` +
        `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
        `scope=${encodeURIComponent(config.scopes.join(' '))}&` +
        `response_type=code&` +
        `state=${state}&` +
        `access_type=offline`;
    
    case 'dropbox':
      return `https://www.dropbox.com/oauth2/authorize?` +
        `client_id=${config.clientId}&` +
        `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
        `response_type=code&` +
        `state=${state}`;
    
    case 'onedrive':
      return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
        `client_id=${config.clientId}&` +
        `scope=${encodeURIComponent(config.scopes.join(' '))}&` +
        `response_type=code&` +
        `redirect_uri=${encodeURIComponent(config.redirectUri)}&` +
        `state=${state}`;
    
    default:
      throw new Error(`Unsupported cloud provider: ${provider}`);
  }
};

// Exchange authorization code for access token
export const exchangeCodeForToken = async (
  provider: string, 
  code: string
): Promise<CloudTokens> => {
  const config = getCloudAuthConfig(provider);
  
  let tokenEndpoint: string;
  let body: any;
  
  switch (provider) {
    case 'google-drive':
      tokenEndpoint = 'https://oauth2.googleapis.com/token';
      body = {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: config.redirectUri
      };
      break;
    
    case 'dropbox':
      tokenEndpoint = 'https://api.dropboxapi.com/oauth2/token';
      body = {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: config.redirectUri
      };
      break;
    
    case 'onedrive':
      tokenEndpoint = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
      body = {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: config.redirectUri
      };
      break;
    
    default:
      throw new Error(`Unsupported cloud provider: ${provider}`);
  }
  
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(body).toString()
  });
  
  if (!response.ok) {
    throw new Error(`Failed to exchange code for token: ${response.statusText}`);
  }
  
  const tokenData = await response.json();
  
  return {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    expiresAt: Date.now() + (tokenData.expires_in * 1000),
    provider,
    userId: '' // Will be populated when stored
  };
};

// Refresh access token
export const refreshAccessToken = async (
  provider: string,
  refreshToken: string
): Promise<CloudTokens> => {
  const config = getCloudAuthConfig(provider);
  
  let tokenEndpoint: string;
  let body: any;
  
  switch (provider) {
    case 'google-drive':
      tokenEndpoint = 'https://oauth2.googleapis.com/token';
      body = {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      };
      break;
    
    case 'dropbox':
      // Dropbox doesn't use refresh tokens in the same way
      throw new Error('Dropbox token refresh not implemented');
    
    case 'onedrive':
      tokenEndpoint = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
      body = {
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      };
      break;
    
    default:
      throw new Error(`Unsupported cloud provider: ${provider}`);
  }
  
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(body).toString()
  });
  
  if (!response.ok) {
    throw new Error(`Failed to refresh token: ${response.statusText}`);
  }
  
  const tokenData = await response.json();
  
  return {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || refreshToken,
    expiresAt: Date.now() + (tokenData.expires_in * 1000),
    provider,
    userId: '' // Will be populated when stored
  };
};