'use strict';

var userModel = require('../../../models/user.js');
var cususerchatModel = require('../../../models/cususerchat.js');

module.exports = function (router) {


	//详情chat
	router.get('/Chat/:userchat/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				cususerchatModel.getcususerchat(req.params.userchat, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","cususerchat":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//
	router.get('/Check/:user/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				cususerchatModel.getcususerchatTime(req.params.user, function(err,ISCresult){
					if (ISCresult[0].ISV==1 ) {
						res.end('{"err":false,"errMsg":""}');
					} else {
						res.end('{"err":true,"errMsg":"当日被访问次数到达极限"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});



};
