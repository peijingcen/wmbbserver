'use strict';

var userModel = require('../../../models/wmbbusers.js');
var signModel = require('../../../models/sign.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		console.log(1111);
		signModel.getsignCount(req.query.signType, function(err, resultCount) {
			console.log('resultCount='+JSON.stringify(resultCount));
			if (!err) {
				signModel.getsigns(req.query.rowCount, req.query.pageIndex, req.query.signType,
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
	router.get('/:sign/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken,  function(result, msg) {
			if (result) {
				signModel.getsign(req.params.sign, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","sign":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"服务不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};