/*
* test get
*/

const client = require('./yundang.js');

function testGet() {
  client.httpGet({
    path: 'http://apis.my56home.com/api/v1/api-standard-haschanged',
    secret: 'd161cb0d-462b-47cb-b6fc-1a6856e0ce78',
    queryData: {
      companyid: '3368',
      standard: 'Carrier,Container,Dock',
      updatetime: '2015-4-17 17:00:00',
    },
  }).then((body) => {
    console.log('-------------------------- test get --------------------------')
    console.log(body);
  }).catch((error) => {
    console.error(error);
  });
}

module.exports = testGet;
