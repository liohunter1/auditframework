param location string
param tags object
param environmentName string
param containerImage string
param bootstrapAdminEmail string
param bootstrapAdminName string
param appBaseUrl string
param smtpHost string
param smtpPort string
param smtpUser string

@secure()
param smtpPass string

param smtpFrom string

@secure()
param nextauthSecret string

var nameSuffix = toLower(uniqueString(resourceGroup().id, environmentName))
var storageName = toLower('st${environmentName}${take(nameSuffix, 8)}')
var fileShareName = 'data'
var logName = 'log-${environmentName}'
var caeName = 'cae-${environmentName}'
var webAppName = 'ca-${environmentName}-web'
var storageLinkName = 'appdata'

// ----- Log Analytics (smallest, 30d retention) -----
resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: logName
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
    workspaceCapping: { dailyQuotaGb: json('0.1') }
  }
}

// ----- Storage Account + SMB file share for SQLite persistence -----
resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  tags: tags
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    accessTier: 'Hot'
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
    largeFileSharesState: 'Disabled'
  }
}

resource fileService 'Microsoft.Storage/storageAccounts/fileServices@2023-05-01' = {
  parent: storage
  name: 'default'
  properties: {
    shareDeleteRetentionPolicy: { enabled: true, days: 7 }
  }
}

resource share 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: fileShareName
  properties: {
    shareQuota: 5
    enabledProtocols: 'SMB'
    accessTier: 'TransactionOptimized'
  }
}

// ----- Container Apps Environment (Consumption only) -----
resource cae 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: caeName
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logs.properties.customerId
        sharedKey: listKeys(logs.id, '2023-09-01').primarySharedKey
      }
    }
    zoneRedundant: false
  }
}

// Bind the Azure Files share as managed environment storage
resource caeStorage 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: cae
  name: storageLinkName
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: fileShareName
      accessMode: 'ReadWrite'
    }
  }
}

// ----- Container App (scale-to-zero, single replica) -----
resource web 'Microsoft.App/containerApps@2024-03-01' = {
  name: webAppName
  location: location
  tags: tags
  properties: {
    environmentId: cae.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 3000
        transport: 'auto'
        allowInsecure: false
        traffic: [ { latestRevision: true, weight: 100 } ]
      }
      secrets: [
        { name: 'smtp-pass', value: smtpPass }
        { name: 'nextauth-secret', value: nextauthSecret }
      ]
    }
    template: {
      containers: [
        {
          name: 'web'
          image: containerImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'NODE_ENV', value: 'production' }
            { name: 'PORT', value: '3000' }
            { name: 'HOSTNAME', value: '0.0.0.0' }
            { name: 'DATABASE_URL', value: 'file:/data/dev.db' }
            { name: 'APP_BASE_URL', value: appBaseUrl }
            { name: 'BOOTSTRAP_ADMIN_EMAIL', value: bootstrapAdminEmail }
            { name: 'BOOTSTRAP_ADMIN_NAME', value: bootstrapAdminName }
            { name: 'SMTP_HOST', value: smtpHost }
            { name: 'SMTP_PORT', value: smtpPort }
            { name: 'SMTP_USER', value: smtpUser }
            { name: 'SMTP_FROM', value: empty(smtpFrom) ? smtpUser : smtpFrom }
            { name: 'SMTP_PASS', secretRef: 'smtp-pass' }
            { name: 'NEXTAUTH_URL', value: appBaseUrl }
            { name: 'NEXTAUTH_SECRET', secretRef: 'nextauth-secret' }
          ]
          volumeMounts: [
            { volumeName: 'appdata', mountPath: '/data' }
          ]
          probes: [
            {
              type: 'Liveness'
              httpGet: { path: '/', port: 3000 }
              initialDelaySeconds: 30
              periodSeconds: 60
              failureThreshold: 5
            }
          ]
        }
      ]
      volumes: [
        {
          name: 'appdata'
          storageType: 'AzureFile'
          storageName: storageLinkName
        }
      ]
      scale: {
        minReplicas: 0
        maxReplicas: 1
      }
    }
  }
  dependsOn: [ caeStorage ]
}

output webAppName string = web.name
output appBaseUrl string = 'https://${web.properties.configuration.ingress.fqdn}'
output storageAccountName string = storage.name
output fileShareName string = fileShareName
