'use strict';

var userModel = require('../../../models/wmbbusers.js');
var oneByoneModel = require('../../../models/oneByone.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		if (req.query.token) {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
				if (result) {
					oneByoneModel.getoneByoneCount(req.query.serv, req.query.servOpti, req.query
						.enquer, req.query.repler, req.query.depaPort, req.query.destPort,
						req.query.port, req.query.enquTimeFrom, req.query.enquTimeTo,
						function(err, resultCount) {
							if (!err) {
								oneByoneModel.getoneByones(req.query.rowCount, req.query
									.pageIndex, req.query.serv, req.query.servOpti, req
									.query.enquer, req.query.repler, req.query.depaPort, req
									.query.destPort,
									req.query.port, req.query.enquTimeFrom, req.query
									.enquTimeTo,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		}
	});

	//详情
	router.get('/:oneByone/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,
			UserInfo) {
			user = UserInfo.user;
			if (result) {
				oneByoneModel.getoneByone(req.params.oneByone, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","oneByone":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});



};