/*
* test post
*/

const client = require('./yundang.js');

function testPost1() {
  const lstbookingcontract = [{
    keyid: '465',
    mobile: '12345678901',
    passid: 'Y',
    dlptid: 'Y',
  }];

  var modelLst = [{
    keyid: '123',
    carriercd: 'CMA',
    referenceno: 'NBTP513715',
    pol: 'CNXMN',
    lstbookingcontract: lstbookingcontract,
  }];

  client.httpPost({
    path: 'http://apis.my56home.com/api/v1/bookingsv2',
    secret: 'd161cb0d-462b-47cb-b6fc-1a6856e0ce78',
    queryData: {
      companyid: '3368',
    },
    formData: {
      data: JSON.stringify(modelLst),
    },
  }).then((body) => {
    console.log('-------------------------- test post --------------------------')
    console.log(body);
  }).catch((error) => {
    console.error(error);
  });
}

function testPost2() {
  const lstbookingcontract = [{
    keyid: '465',
    mobile: '12345678901',
    passid: 'Y',
    dlptid: 'Y',
  }];

  var modelLst = [{
    carriercd: 'CMA',
    referenceno: 'NBTP513715',
    pol: 'CNXMN',
    lstbookingcontract: lstbookingcontract,
  }];

  client.httpPost({
    path: 'http://apis.my56home.com/api/v1/bookingv2-liner',
    secret: 'd161cb0d-462b-47cb-b6fc-1a6856e0ce78',
    queryData: {
      companyid: '3368',
    },
    formData: {
      data: JSON.stringify(modelLst),
    },
  }).then((body) => {
    console.log('-------------------------- test post --------------------------')
    console.log(body);
  }).catch((error) => {
    console.error(error);
  });
}

//module.exports = testPost;
module.exports = {
  testPost1,
  testPost2,
};