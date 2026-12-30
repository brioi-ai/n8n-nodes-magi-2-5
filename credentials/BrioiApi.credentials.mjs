export class BrioiApi {
  name = 'brioiApi'
  displayName = 'Brioi API'
  documentationUrl = 'https://brioi.com/en/docs/magi-2-5/'
  properties = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Brioi MAGI or default group API key from https://vip.brioi.com/keys'
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://vip.brioi.com',
      required: true
    }
  ]
  authenticate = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}'
      }
    }
  }
}
