'use strict';

var mysql_query = require('../mysql/mysql_query');
var request = require('request');
//获取最新的
var getaccesstoken = function(callback) {
	mysql_query('SELECT access_token from wm_accesstoken ORDER BY id DESC LIMIT 1;',
		[], callback);
};

module.exports.getBindUsersOpenid = function(callback) {
	mysql_query(
		'SELECT wxtoken,VIPType from v_user WHERE wxtoken is not NUll AND VIPType <= 4 AND IFNULL(leav,0)=0;',
		[], callback);
};

module.exports.getAllOpenid = function(callback) {
	mysql_query('SELECT wxtoken from wm_user WHERE wxtoken is not NUll;',
		[], callback);
};

module.exports.getPushOpenid = function(callback) {
	mysql_query('SELECT wxtoken from wm_user WHERE wxtoken is not NUll AND IsPush=1;',
		[], callback);
};

module.exports.getBindUsersBylineOpenid = function(line, callback) {
	mysql_query('SELECT user,wxtoken, IFNULL(wshowname,\'\') wshowname,VIPType from v_user '+
	'WHERE wxtoken is not NUll AND IFNULL(leav,0)=0 '+
	'AND (IFNULL(IsCabdisp,0)=1 OR user in (select user from v_userByS)) AND user in (select user from wm_userByline where line = ?); ',
	[line], callback);
};

module.exports.getBindUsersByExmOpenid = function(callback) {
	mysql_query('SELECT user,wxtoken,IFNULL(wshowname,\'\') wshowname,VIPType from v_user ' +
		'WHERE wxtoken is not NUll AND IFNULL(leav,0)=0 ' +
		'AND (IFNULL(IsExm,0)=1 AND VIPType <= 4); ',
		[], callback);
};

module.exports.SendtoWeChat = function(params, callback) {
	console.log('params=' + JSON.stringify(params));
	getaccesstoken(function(err, resultaccesstoken) {
		var accesstoken = resultaccesstoken[0].access_token;
		//var accesstoken = '89_ARnTEj1sECF8oqhxNi7W0xqsfDoS_Dr-caOz2swH5Q15Uam49PVJhQflcodUvOAoiq8DYOuZyReltFuvqnKd-yILlerBRXN5bX0NzPR8B_ncl1Q85FqSmip2rbAJPUjAIAFLQ';

		var content = JSON.stringify(params);
		var options = {
			header: 'Content-Type:application/x-www-form-urlencoded',
			method: 'post',
			url: 'https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=' + accesstoken,
			body: JSON.stringify(params)
		};

		request(options, function(err, resp, body) {
			callback(err, resp, body)
		});
	});
};

module.exports.SendWeixinByOne = function(nickName,msg,callback) {
	console.log('nickName='+nickName);
	console.log('msg='+msg);
	const options = {
		method: 'POST',
		url: 'http://101.37.71.176:3300/sendMsg',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			"nickName": nickName,
			"msg": msg
		})
	};
	request(options, function(error, response, body){
		if (error) {
			console.log('Error occurred, but no error message provided');
		}
	});
};
