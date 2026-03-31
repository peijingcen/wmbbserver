'use strict';

var userModel = require('../../../models/wmbbusers.js');
var userBylineModel = require('../../../models/userByline.js');

module.exports = function(router) {
	//更新
	router.put('/', function(req, res) {
		console.log('userName=' + req.body.userName);
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			console.log('result=' + JSON.stringify(result));
			if (result) {
				userBylineModel.existsuserByline(req.body.user, req.body.line, function(err,
					existsresult) {
					if (existsresult.length > 0) {
						userBylineModel.edituserByline(existsresult[0].userByline, req.body.enable,
							function(err, edresult) {
								res.end('{"err":false,"errMsg":"","userByline":' +
									existsresult[0].userByline + '}');
							});
					} else {
						userBylineModel.newuserByline(req.body.user, req.body.line, req.body.enable,
							function(err, inresult) {
								res.end('{"err":false,"errMsg":"","userByline":' +
									inresult.insertId + '}');
							});
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:user/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			console.log('result=' + JSON.stringify(result));
			if (result) {
				userBylineModel.selectuserByline(req.params.user, req.query.lineType, function(err,
					selectresult) {
					console.log('selectresult=' + JSON.stringify(selectresult));
					res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(
						selectresult) + '}');
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

}