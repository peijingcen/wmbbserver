/*
* index
*/

//const MakeHash = require('./makeHash');
const MakeHashFun = require('./MakeHashFun');
const sendRequest = require('./sendRequest');

function appendQuery(path, query) {
  var url = path;
  if (query) {
    url += `?${query}`;
  }
  return url;
}

module.exports.queryPayloadRequest = function( path,  secret, queryData, method ) {
  // hash
//const makeHash = new MakeHash({
//  payload: 'query',
//  queryData,
//});
//makeHash.attachTimestamp()
//makeHash.attachHash(secret);
  
  //hash1
  var queryItems = MakeHashFun.parseData(queryData);
	MakeHashFun.attachTimestamp('query',queryItems,[]);
	MakeHashFun.attachHash(secret,'query',queryItems,[]);
  // send
//return sendRequest({
//  url: appendQuery(path, makeHash.getQueryString()),
//  method,
//});
   
  // send1
  return sendRequest({
    url: appendQuery(path, MakeHashFun.getQueryString(queryItems)),
    method,
  });  
}

module.exports.formPayloadRequest = function( path, secret, queryData, formData,method ) {
  // hash
//const makeHash = new MakeHash({
//  payload: 'form',
//  queryData,
//  formData,
//});
//makeHash.attachTimestamp();
//makeHash.attachHash(secret);
  
  //hash1
  var queryItems = MakeHashFun.parseData(queryData);
  var formItems = MakeHashFun.parseData(formData);  
	MakeHashFun.attachTimestamp('form',queryItems,formItems);
	MakeHashFun.attachHashPost(secret,'form',queryItems,formItems);  
  
  // send
//return sendRequest({
//  url: appendQuery(path, makeHash.getQueryString()),
//  formData: makeHash.getFormData(),
//  method,
//  headers: [{
//    name: 'content-type',
//    value: 'application/x-www-form-urlencoded',
//  }],
//});
  
  // send1
	return sendRequest({
	    url: appendQuery(path, MakeHashFun.getQueryString(queryItems)),
	    formData: MakeHashFun.getFormData(formItems),
	    method,
	    headers: [{
	      name: 'content-type',
	      value: 'application/x-www-form-urlencoded',
	    }],
	});  
}

/*
module.exports = {
  queryPayloadRequest,
  formPayloadRequest,
};*/
