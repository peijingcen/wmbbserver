'use strict';

var userModel = require('../../../models/user.js');
var servModel = require('../../../models/serv.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				servModel.getServCount(req.query.servType, function(err, resultCount) {
					if (!err) {
						servModel.getServs(req.query.rowCount, req.query.pageIndex, req.query.servType,
							function(err, result) {
								res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' +
									resultCount[0].totalRows +
									',\"rowCount\":' + result.length +
									',\"rows\":' + JSON.stringify(result) + '}');
							});
					} else {
						res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//详情
	router.get('/:serv/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				servModel.getServ(req.params.serv, function(err, result) {
					if (result.length) {
						res.end('{\"err\":false,\"errMsg\":\"\",\"serv\":' + JSON.stringify(
							result[0]) + '}');
					} else {
						res.end('{\"err\":true,\"errMsg\":\"服务不存在。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});
};