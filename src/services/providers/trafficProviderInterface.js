/**
 * Base Traffic Provider Interface
 */
class TrafficProviderInterface {
  constructor(name) {
    if (new.target === TrafficProviderInterface) {
      throw new TypeError('Cannot construct TrafficProviderInterface instances directly.');
    }
    this.name = name;
  }

  async checkConfiguration() {
    throw new Error('Method checkConfiguration() must be implemented.');
  }

  async fetchObservations(junctions) {
    throw new Error('Method fetchObservations() must be implemented.');
  }

  getHealth() {
    throw new Error('Method getHealth() must be implemented.');
  }
}

module.exports = {
  TrafficProviderInterface,
};
