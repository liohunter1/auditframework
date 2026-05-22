targetScope = 'subscription'

@minLength(1)
@maxLength(48)
@description('Short environment / app name (used in resource names).')
param environmentName string = 'saos'

@minLength(1)
@description('Primary Azure region. Pick the cheapest near your users.')
param location string = 'eastus'

@description('Container image to run. Example: ghcr.io/liohunter1/auditframework:latest')
param containerImage string

@description('Email of the bootstrap Platform Administrator.')
param bootstrapAdminEmail string

@description('Friendly name of the bootstrap Platform Administrator.')
param bootstrapAdminName string = 'Platform Administrator'

@description('Public origin of the deployed app (set after first deploy).')
param appBaseUrl string = ''

@description('SMTP host.')
param smtpHost string = 'smtp.gmail.com'

@description('SMTP port.')
param smtpPort string = '587'

@description('SMTP username (authenticated account).')
param smtpUser string

@secure()
@description('SMTP app password / API key.')
param smtpPass string

@description('SMTP From header (defaults to smtpUser).')
param smtpFrom string = ''

@secure()
@description('NextAuth.js encryption secret (openssl rand -base64 32).')
param nextauthSecret string

var tags = {
  app: environmentName
  costProfile: 'minimal'
}

resource rg 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: 'rg-${environmentName}'
  location: location
  tags: tags
}

module resources 'resources.bicep' = {
  name: 'resources'
  scope: rg
  params: {
    location: location
    tags: tags
    environmentName: environmentName
    containerImage: containerImage
    bootstrapAdminEmail: bootstrapAdminEmail
    bootstrapAdminName: bootstrapAdminName
    appBaseUrl: appBaseUrl
    smtpHost: smtpHost
    smtpPort: smtpPort
    smtpUser: smtpUser
    smtpPass: smtpPass
    smtpFrom: smtpFrom
    nextauthSecret: nextauthSecret
  }
}

output AZURE_LOCATION string = location
output AZURE_RESOURCE_GROUP string = rg.name
output AZURE_CONTAINER_APP_NAME string = resources.outputs.webAppName
output APP_BASE_URL string = resources.outputs.appBaseUrl
output STORAGE_ACCOUNT_NAME string = resources.outputs.storageAccountName
output FILE_SHARE_NAME string = resources.outputs.fileShareName
