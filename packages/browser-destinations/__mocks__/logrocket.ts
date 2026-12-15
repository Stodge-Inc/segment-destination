export default {
  init() {
    window._LRLogger = jest.fn()
  },
  identify: jest.fn(),
  track: jest.fn()
}
