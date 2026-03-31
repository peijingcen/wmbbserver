'use strict';

var userModel = require('../../../models/wmbbusers.js');
var hiringModel = require('../../../models/hiring.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		hiringModel.gethiringCount(function(err, resultCount) {
			if (!err) {
				hiringModel.gethirings(req.query.rowCount, req.query.pageIndex,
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
	});

	//详情
	router.get('/:hiring/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				hiringModel.gethiring(req.params.hiring, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","hiring":' + JSON
							.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"行业不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};