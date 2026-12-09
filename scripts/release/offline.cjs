// Release tests must never load credentials or reach providers.
const Module = require('node:module');
const load = Module._load;
Module._load = function(name, ...args) {
  if (name === 'dotenv' || name === 'dotenv/config') return { config: () => ({ parsed: {} }) };
  return load.call(this, name, ...args);
};
const blocked = () => { throw Error('Release tests cannot make network requests. Supply a test double.'); };
global.fetch = blocked;
for (const protocol of ['node:http', 'node:https']) {
  const api = require(protocol); api.request = blocked; api.get = blocked;
}

const net=require('node:net');net.connect=blocked;net.createConnection=blocked;require('node:tls').connect=blocked;
