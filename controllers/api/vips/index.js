'use strict';

var userModel = require('../../../models/user.js');
var vipModel = require('../../../models/vip.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				if (req.query.chkVip){
					vipModel.checkVip(req.query.userName, function (err,resVip) {
						if (resVip.length > 0 && resVip[0].totalRows > 0){
							res.end('{"err":false,"errMsg":"","isVip":true}');
						}
						else {
							res.end('{"err":false,"errMsg":"","isVip":false}');
						}
					})
				}
				else if (req.query.chkAudi){
					vipModel.checkAudi(req.query.userName, function (err,resAudi) {
						if (resAudi.length > 0 && resAudi[0].totalRows > 0){
							res.end('{"err":false,"errMsg":"","isAudi":true}');
						}
						else {
							res.end('{"err":false,"errMsg":"","isAudi":false}');
						}
					})
				}
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情chat
	router.get('/Chat/:userchat/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				vipModel.getvipuserchat(req.params.userchat, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","userchat":' + JSON.stringify(result[0]) + '}');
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

	//新建
	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				vipModel.checkAudi(req.body.userName, function (err,resAudi) {
					if (resAudi.length > 0 && resAudi[0].totalRows > 0){
						res.end('{"err":true,"errMsg":"您所在的公司已经申请过认证，无需重复申请。"}');
					}
					else {
						userModel.chkAdmiUser(req.body.userName, function (err,resAdmi){
							if(resAdmi.length > 0 ){
								vipModel.addVip(resAdmi[0].user, resAdmi[0].comp, function (err, result) {
									res.end('{"err":false,"errMsg":"","memb":' + result.insertId + '}');
								})
							}
							else {
								res.end('{"err":true,"errMsg":"只有公司管理员或个人用户才能申请认证。"}');
							}
						})
					}
				})
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};
