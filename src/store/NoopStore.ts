import { EventStore } from './EventStore'

/** Default — drops everything on the floor. Holds the plugin slot open. */
export class NoopStore implements EventStore {
  readonly name = 'noop'
  async append() {
    // intentionally empty
  }
}
