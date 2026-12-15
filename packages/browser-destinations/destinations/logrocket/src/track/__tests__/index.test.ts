import { Analytics, Context } from '@segment/analytics-next'
import plugins from '../../index'
import LogRocket from 'logrocket'
import { trackSubscription } from '../../test_utilities'

jest.mock('logrocket')

describe('Logrocket.track', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, '_LRLogger')
  })
  it('sends track events to logrocket', async () => {
    const [event] = await plugins({ appID: 'log/rocket', subscriptions: [trackSubscription] })

    await event.load(Context.system(), {} as Analytics)
    const trackSpy = jest.spyOn(LogRocket, 'track')

    const name = 'testName'
    const properties = {
      goodbye: 'moon'
    }

    await event.track?.(
      new Context({
        type: 'track',
        name,
        properties
      })
    )

    expect(trackSpy).toHaveBeenCalledWith(name, properties)
  })
})
