import { Analytics, Context } from '@segment/analytics-next'
import { loadScript } from '@segment/browser-destination-runtime/load-script'
import plugin from '..'

jest.mock('@segment/browser-destination-runtime/load-script')

const mockLoadScript = loadScript as jest.MockedFunction<typeof loadScript>

afterEach(() => {
  Reflect.deleteProperty(window, 'upollo')
})

async function loadDestination() {
  const [event] = await plugin({
    apiKey: '123',
    subscriptions: [
      {
        enabled: true,
        name: 'Identify',
        subscribe: 'type = "identify"',
        partnerAction: 'identifyUser',
        mapping: {}
      }
    ]
  })

  await event.load(Context.system(), {} as Analytics)
}

it('loads the Upollo script and initializes the client with the configured key', async () => {
  const UpolloClient = jest.fn()
  mockLoadScript.mockImplementationOnce(async () => {
    window.upollo = { UpolloClient }
    return document.createElement('script')
  })

  await loadDestination()

  expect(loadScript).toHaveBeenCalledWith('https://cdn.upollo.ai/web/0.2/bundle.min.js')
  expect(UpolloClient).toHaveBeenCalledWith('123')
})

it('reports script loading failures', async () => {
  mockLoadScript.mockRejectedValueOnce(new Error('CDN unavailable'))

  await expect(loadDestination()).rejects.toThrow('Could not load the Upollo client Error: CDN unavailable')
  expect(window.upollo).toBeUndefined()
})
