/*
* index
*/

var YD = require('../../../models/yundang.js');

function httpGet( path, secret, queryData ) {
  return YD.queryPayloadRequest( path, secret, queryData, 'GET' );
}

function httpPost( path, secret, queryData, formData ) {
  return YD.formPayloadRequest( path, secret, queryData, formData, 'POST' );
}

module.exports = {
	httpGet,
  httpPost
};
