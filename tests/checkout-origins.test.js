const test = require('node:test');
const assert = require('node:assert/strict');
const { websiteReturnOrigin, cmsCardReturnUrl } = require('../lib/checkoutOrigins');

function withEnv(values, check) {
  const before = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  try {
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    check();
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

test('marketing chooses only a configured return origin', () => {
  withEnv({ CLIENT_URL: 'https://checkout.example.test', CLIENT_ALTERNATE_URL: 'https://www.checkout.example.test',
    WHOP_WEBSITE_CUSTOM_RETURN_ORIGIN: 'http://localhost:5211' }, () => {
    assert.equal(websiteReturnOrigin(false, 'https://untrusted.example.test'), 'https://checkout.example.test');
    assert.equal(websiteReturnOrigin(false, 'https://www.checkout.example.test'), 'https://www.checkout.example.test');
    assert.equal(websiteReturnOrigin(true, 'https://www.checkout.example.test'), 'https://www.checkout.example.test');
  });
});

test('CMS return uses the same configured destination in either provider mode', () => {
  withEnv({ NODE_ENV: 'development', CMS_URL: 'https://localhost:5180', WHOP_RETURN_ORIGIN: undefined }, () => {
    for (const sandbox of [true, false]) assert.equal(cmsCardReturnUrl(sandbox, 'site-1').href,
      'https://localhost:5180/billing?checkout=returned&site=site-1');
  });
});

test('CMS magic-link origins permit localhost only in development and fail closed', () => {
  const {cmsOrigin}=require('../lib/checkoutOrigins');
  withEnv({NODE_ENV:'development',CMS_URL:'http://localhost:5180'},()=>assert.equal(cmsOrigin(),'http://localhost:5180'));
  withEnv({NODE_ENV:'production',CMS_URL:'http://localhost:5180'},()=>assert.throws(cmsOrigin,{status:503}));
  withEnv({NODE_ENV:'production',CMS_URL:undefined,CMS_PUBLIC_URL:undefined},()=>assert.throws(cmsOrigin,{status:503}));
});

 test('standalone Websites returns stay on their approved origin while old purchases retain the parent', () => {
  withEnv({ CLIENT_URL: 'https://parent.example.test', CLIENT_ALTERNATE_URL: 'https://www.parent.example.test',
    WEBSITES_ORIGIN: 'https://websites.example.test' }, () => {
    assert.equal(websiteReturnOrigin(false, 'https://websites.example.test'), 'https://websites.example.test');
    assert.equal(websiteReturnOrigin(false), 'https://parent.example.test');
    assert.equal(websiteReturnOrigin(false, 'https://websites.example.test.evil.test'), 'https://parent.example.test');
  });
});

test('TLS localhost CMS is allowed only with explicit local opt-in', () => {
  withEnv({ CMS_URL: 'https://localhost:5180' }, () => {
    const {origin}=require('../lib/checkoutOrigins');
    assert.equal(origin('CMS_URL',{local:true}), 'https://localhost:5180');
    assert.throws(()=>origin('CMS_URL'),{status:503});
  });
});
