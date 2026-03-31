'use strict';

var userModel = require('../../../models/wmbbusers.js');
var perscoreModel = require('../../../models/perscore.js');
var scorestandardModel = require('../../../models/scorestandard.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(err, userInfo) {
			user = userInfo.user;
			if (err) {
				scorestandardModel.getscorestandard(function(err, standardresult) {
					perscoreModel.getperscoreBydayByuser(user, function(err, perscoreresult) {
						if (!err) {
							res.end('{"err":false,"errMsg":""' + ',"rowCount":' + standardresult.length +
								',"perscoreresult":' + JSON.stringify(perscoreresult[0]) + ',"standardrows":' + JSON.stringify(standardresult) + '}');
						} else {
							res.end('{"err":false,"errMsg":""' + ',"rowCount":' + standardresult.length +
								',"standardrows":' + JSON.stringify(standardresult) + '}');
						}
					}); 
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				scorestandardModel.newcorestandard(req.body.EType, req.body.score, req.body.remark,
					function(err, result) {
						res.end('{"err":false,"errMsg":"","scorestandard":' + result.insertId +'}');
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//修改
	router.put('/:scorestandard/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				scorestandardModel.editscorestandard(req.params.scorestandard, req.body.score, req.body.remark,
					function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":"","scorestandard":' + req.params.scorestandard + '}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};